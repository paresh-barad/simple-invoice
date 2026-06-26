import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { calculateInvoiceAmounts } from '../invoice-calculations';
import { CreateInvoiceDto } from '../dto/create-invoice.dto';

@ValidatorConstraint({ name: 'isDiscountWithinInvoiceTotal', async: false })
export class IsDiscountWithinInvoiceTotalConstraint
  implements ValidatorConstraintInterface
{
  validate(_discount: number, args: ValidationArguments): boolean {
    const dto = args.object as CreateInvoiceDto;
    if (!dto.item?.quantity || !dto.item?.rate) {
      return true;
    }

    const amounts = calculateInvoiceAmounts({
      quantity: dto.item.quantity,
      rate: dto.item.rate,
      taxPercent: dto.taxPercent ?? 10,
      discount: dto.discount ?? 0,
    });

    return amounts.totalAmount >= 0;
  }

  defaultMessage(): string {
    return 'Discount cannot exceed invoice subtotal plus tax';
  }
}

export function IsDiscountWithinInvoiceTotal(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsDiscountWithinInvoiceTotalConstraint,
    });
  };
}
