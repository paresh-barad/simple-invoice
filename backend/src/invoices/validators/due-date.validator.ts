import {
  registerDecorator,
  ValidationArguments,
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isDueDateOnOrAfterInvoiceDate } from '../invoice-calculations';

@ValidatorConstraint({ name: 'isDueDateOnOrAfterInvoiceDate', async: false })
export class IsDueDateOnOrAfterInvoiceDateConstraint
  implements ValidatorConstraintInterface
{
  validate(dueDate: string, args: ValidationArguments): boolean {
    const object = args.object as { invoiceDate?: string };
    if (!object.invoiceDate || !dueDate) {
      return true;
    }
    return isDueDateOnOrAfterInvoiceDate(object.invoiceDate, dueDate);
  }

  defaultMessage(): string {
    return 'dueDate must be on or after invoiceDate';
  }
}

export function IsDueDateOnOrAfterInvoiceDate(
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsDueDateOnOrAfterInvoiceDateConstraint,
    });
  };
}
