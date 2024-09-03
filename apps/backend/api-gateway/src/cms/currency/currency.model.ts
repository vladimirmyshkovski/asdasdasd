import { Field, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import { Currency } from '@kvads/proto/dist/target/cms/cms.interfaces';
import {
  CreateCurrencyRequest,
  GetCurrenciesRequest,
} from '@kvads/proto/dist/target/cms/currency/currency.pb';

@ObjectType()
export class CurrencyModel implements Currency {
  @Field(() => ID!)
  id: string;

  @Field(() => String!)
  name: string;

  @Field(() => String!)
  symbol: string;
}

@InputType()
export class GetCurrenciesInput implements GetCurrenciesRequest {
  @Field(() => Int!, { nullable: true })
  offset?: number;

  @Field(() => Int!, { nullable: true })
  limit?: number;
}

@InputType()
export class CreateCurrencyInput implements CreateCurrencyRequest {
  @Field(() => String!)
  name: string;

  @Field(() => String!)
  symbol: string;

  @Field(() => Int!)
  value: number;
}
