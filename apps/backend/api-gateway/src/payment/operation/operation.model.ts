import { PaymentOperation } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { Field, HideField, ID, Int, ObjectType } from '@nestjs/graphql';
import { PaymentAmountModel } from '../amount';

@ObjectType()
export class PaymentOperationModel implements PaymentOperation {
  @Field(() => ID) id: string;
  amount: PaymentAmountModel;

  @Field(() => Boolean)
  income: boolean;

  @Field(() => String)
  account: string;

  @Field(() => String, { nullable: true })
  contentId: string;

  @Field(() => String)
  from: string;

  @Field(() => String)
  to: string;

  @HideField()
  createdAt: Date;

  @HideField()
  updatedAt: Date;
}

@ObjectType()
export class BalanceModel {
  @Field(() => Int)
  balance: number;
}
