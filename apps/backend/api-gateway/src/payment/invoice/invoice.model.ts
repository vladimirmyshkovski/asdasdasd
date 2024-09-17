import {
  Field,
  InputType,
  Int,
  ObjectType,
  ID,
  HideField,
} from '@nestjs/graphql';
import { CreatePaymentEvmInvoiceRequest } from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { PaymentPlanModel } from '../plan';
import { PaymentAmountModel } from '../amount';

@ObjectType()
export class PaymentInvoiceModel {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  account: string;

  @Field(() => String)
  chainId: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Date)
  startAt: Date;

  @Field(() => Date)
  endAt: Date;

  @Field(() => PaymentPlanModel)
  plan: PaymentPlanModel;

  @Field(() => PaymentAmountModel)
  amount: PaymentAmountModel;

  @Field(() => ID!)
  amountId: string;
}

@ObjectType()
export class PaymentEvmInvoiceModel {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  account: string;

  @Field(() => String)
  chainId: string;

  @Field(() => PaymentPlanModel)
  plan: PaymentPlanModel;

  @Field(() => ID!)
  amountId: string;

  @Field(() => PaymentAmountModel)
  amount: PaymentAmountModel;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Date)
  startAt: Date;

  @Field(() => Date)
  endAt: Date;
}

@InputType()
export class CreatePaymentEvmInvoiceInput
  implements CreatePaymentEvmInvoiceRequest
{
  @Field(() => String)
  account: string;

  @HideField()
  amountId: string;

  @Field(() => String!)
  paymentCurrencyId: string;

  @Field(() => Int!)
  paymentAmountValue: number;

  @Field(() => String)
  chainId: string;

  @Field(() => String)
  planId: string;
}
