import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { DATE_ONLY_PATTERN, MAX_PAGE_SIZE } from '../../common/constants/app.constants';
import { DisplayInvoiceStatus } from '../enums/invoice-status.enum';

export class ListInvoicesQueryDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(MAX_PAGE_SIZE)
  pageSize?: number = 10;

  @ApiPropertyOptional({ enum: ['invoiceDate', 'dueDate', 'totalAmount'] })
  @IsOptional()
  @IsIn(['invoiceDate', 'dueDate', 'totalAmount'])
  sortBy?: 'invoiceDate' | 'dueDate' | 'totalAmount';

  @ApiPropertyOptional({ enum: ['ASC', 'DESC'] })
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  ordering?: 'ASC' | 'DESC';

  @ApiPropertyOptional({ enum: ['Draft', 'Pending', 'Paid', 'Overdue'] })
  @IsOptional()
  @IsIn(['Draft', 'Pending', 'Paid', 'Overdue'])
  status?: DisplayInvoiceStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  keyword?: string;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, { message: 'fromDate must be YYYY-MM-DD' })
  fromDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(DATE_ONLY_PATTERN, { message: 'toDate must be YYYY-MM-DD' })
  toDate?: string;
}
