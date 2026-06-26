import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Min,
} from 'class-validator';

export class InvoiceItemDto {
  @ApiProperty({ example: 'Honda RC150' })
  @IsString()
  @IsNotEmpty({ message: 'Item name is required' })
  name: string;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt({ message: 'Item quantity must be a positive integer' })
  @IsPositive({ message: 'Item quantity must be a positive integer' })
  quantity: number;

  @ApiProperty({ example: 1000 })
  @Type(() => Number)
  @IsNumber({}, { message: 'Item rate must be a positive number' })
  @IsPositive({ message: 'Item rate must be a positive number' })
  rate: number;
}
