import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
} from 'class-validator';

@ValidatorConstraint({ name: 'customText', async: false })
export class AmountConstraint implements ValidatorConstraintInterface {
  validate(amount: number, args: ValidationArguments) {
    return (
      args.constraints[0] + amount >= args.constraints[1] &&
      args.constraints[0] + amount <= args.constraints[2]
    ); // for async validations you must return a Promise<boolean> here
  }

  defaultMessage(args: ValidationArguments) {
    // here you can provide default error message if validation failed
    return `PexelsRequestDto::amount: from + amount can not be greater then ${args.constraints[1]}-${args.constraints[2]}`;
  }
}
