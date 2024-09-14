import { Field, InputType, Int, ObjectType, ID } from '@nestjs/graphql';
import {
  PaymentAmount,
  PaymentInvoice,
  PaymentCurrency,
  PaymentEvmInvoice,
} from '@kvads/proto/dist/target/payment/payment.interfaces';
import { CreatePaymentEvmInvoiceRequest } from '@kvads/proto/dist/target/payment/invoice/invoice.pb';
import { PaymentPlanModel } from '../plan';

@ObjectType()
export class PaymentCurrencyModel {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  symbol: string;
}

@ObjectType()
export class PaymentAmountModel {
  @Field(() => ID!)
  id: string;

  @Field(() => Number)
  value: number;

  @Field(() => PaymentCurrencyModel)
  currency: PaymentCurrencyModel;
}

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

  @Field(() => PaymentAmountModel)
  amount: PaymentAmountModel;

  @Field(() => String)
  chainId: string;

  @Field(() => String)
  planId: string;
}
