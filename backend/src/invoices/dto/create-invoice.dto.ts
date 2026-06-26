import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  DATE_ONLY_PATTERN,
  SUPPORTED_CURRENCIES,
} from '../../common/constants/app.constants';
import { CustomerDto } from './customer.dto';
import { InvoiceItemDto } from './invoice-item.dto';
import { IsDueDateOnOrAfterInvoiceDate } from '../validators/due-date.validator';
import { IsDiscountWithinInvoiceTotal } from '../validators/discount.validator';

export class CreateInvoiceDto {
  @ApiProperty({ example: 'IV1780488206995' })
  @IsString()
  @IsNotEmpty({ message: 'Invoice number is required' })
  @MaxLength(64)
  invoiceNumber: string;

  @ApiProperty({ example: '2026-06-03' })
  @Matches(DATE_ONLY_PATTERN, { message: 'Invoice date must be YYYY-MM-DD' })
  invoiceDate: string;

  @ApiProperty({ example: '2026-07-03' })
  @Matches(DATE_ONLY_PATTERN, { message: 'Due date must be YYYY-MM-DD' })
  @IsDueDateOnOrAfterInvoiceDate()
  dueDate: string;

  @ApiProperty({ example: 'AUD', enum: SUPPORTED_CURRENCIES })
  @IsIn(SUPPORTED_CURRENCIES, { message: 'Currency must be AUD, USD, or GBP' })
  currency: string;

  @ApiPropertyOptional({ example: '#5721662' })
  @IsOptional()
  @IsString()
  @MaxLength(64)
  invoiceReference?: string;

  @ApiPropertyOptional({ example: 'Invoice is issued to Kanglee' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @ApiProperty({ type: CustomerDto })
  @ValidateNested()
  @Type(() => CustomerDto)
  customer: CustomerDto;

  @ApiProperty({ type: InvoiceItemDto })
  @ValidateNested()
  @Type(() => InvoiceItemDto)
  item: InvoiceItemDto;

  @ApiPropertyOptional({ example: 10, default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Tax must be a non-negative number' })
  @Min(0, { message: 'Tax must be a non-negative number' })
  @Max(100, { message: 'Tax cannot exceed 100%' })
  taxPercent?: number = 10;

  @ApiPropertyOptional({ example: 0, default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Discount must be a non-negative number' })
  @Min(0, { message: 'Discount must be a non-negative number' })
  @IsDiscountWithinInvoiceTotal()
  discount?: number = 0;
}
