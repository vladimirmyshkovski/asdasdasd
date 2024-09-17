import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { PaymentAmount } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { CreatePaymentAmountRequest } from '@kvads/proto/dist/target/payment/amount/amount.pb';
import { PaymentCurrencyModel } from '../currency';

@ObjectType()
export class PaymentAmountModel implements PaymentAmount {
  @Field(() => ID!)
  id: string;

  @Field(() => PaymentCurrencyModel)
  currency: PaymentCurrencyModel;

  @Field(() => Int!)
  value: number;
}

@InputType()
export class GetPaymentCurrenciesInput {
  @Field(() => Int!, { nullable: true })
  offset?: number;

  @Field(() => Int!, { nullable: true })
  limit?: number;
}

@InputType()
export class CreatePaymentAmountInput implements CreatePaymentAmountRequest {
  @Field(() => Int!)
  value: number;

  @Field(() => String!)
  currencyId: string;
}
