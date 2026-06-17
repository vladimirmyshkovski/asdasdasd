import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { PaymentPlanModel } from '../plan';
import { PaymentAmountModel } from '../amount';

@ObjectType()
export class PaymentInvoiceModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  chainId: string;

  @Field(() => Date, { nullable: true })
  createdDate?: Date;

  @Field(() => Date, { nullable: true })
  updatedDate?: Date;

  @Field(() => Date, { nullable: true })
  startDate?: Date;

  @Field(() => Date, { nullable: true })
  endDate?: Date;

  @Field(() => PaymentPlanModel)
  plan: PaymentPlanModel;

  @Field(() => PaymentAmountModel)
  amount: PaymentAmountModel;

  @Field(() => ID)
  amountId: string;
}

@ObjectType()
export class PaymentEvmInvoiceModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  chainId: string;

  @Field(() => PaymentPlanModel)
  plan: PaymentPlanModel;

  @Field(() => ID)
  amountId: string;

  @Field(() => PaymentAmountModel)
  amount: PaymentAmountModel;

  @Field(() => Date, { nullable: true })
  createdDate?: Date;

  @Field(() => Date, { nullable: true })
  updatedDate?: Date;

  @Field(() => Date, { nullable: true })
  startDate?: Date;

  @Field(() => Date, { nullable: true })
  endDate?: Date;
}

@InputType()
export class CreatePaymentEvmInvoiceInput {
  @Field(() => String)
  currencyId: string;

  @Field(() => Int)
  value: number;
}
