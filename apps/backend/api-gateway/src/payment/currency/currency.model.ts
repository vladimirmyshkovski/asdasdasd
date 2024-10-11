import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { PaymentCurrency } from '@kvads/proto/dist/target/payment/payment.interfaces';
import {
  CreatePaymentCurrencyRequest,
  GetPaymentCurrenciesRequest,
} from '@kvads/proto/dist/target/payment/currency/currency.pb';

@ObjectType()
export class PaymentCurrencyModel implements PaymentCurrency {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  symbol: string;

  @Field(() => String)
  chainId: string;

  @Field(() => Number)
  decimalPlaces: number;
}

@InputType()
export class GetPaymentCurrenciesInput implements GetPaymentCurrenciesRequest {
  @Field(() => Int, { nullable: true })
  offset?: number;

  @Field(() => Int, { nullable: true })
  limit?: number;
}

@InputType()
export class CreatePaymentCurrencyInput
  implements CreatePaymentCurrencyRequest
{
  @Field(() => String)
  name: string;

  @Field(() => String)
  symbol: string;

  @Field(() => Int)
  value: number;
}
