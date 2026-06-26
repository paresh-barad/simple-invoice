import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DEFAULT_JWT_EXPIRY_SECONDS } from '../common/constants/app.constants';
import { LoginDto } from './dto/login.dto';
import { LoginResponseDto, UserProfileDto } from './dto/auth-response.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  private getExpiresInSeconds(): number {
    const configured = Number(
      this.configService.get<string>(
        'JWT_EXPIRY',
        String(DEFAULT_JWT_EXPIRY_SECONDS),
      ),
    );

    return Number.isFinite(configured) && configured > 0
      ? configured
      : DEFAULT_JWT_EXPIRY_SECONDS;
  }

  async login(dto: LoginDto): Promise<LoginResponseDto> {
    const user = await this.usersService.validateCredentials(
      dto.email,
      dto.password,
    );
    const expiresIn = this.getExpiresInSeconds();

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email,
      },
      { expiresIn },
    );

    return { accessToken, expiresIn };
  }

  async getProfile(userId: string): Promise<UserProfileDto> {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user.id,
      email: user.email,
      fullname: user.fullname,
    };
  }
}
