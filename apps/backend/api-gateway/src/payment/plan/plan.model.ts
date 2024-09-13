import { Field, ObjectType, ID, InputType, HideField } from '@nestjs/graphql';
import { PaymentPlan } from '@kvads/proto/dist/target/payment/payment.interfaces';
import { PaymentInvoiceModel } from '../invoice';
import { CreatePaymentPlanRequest } from '@kvads/proto/dist/target/payment/plan/plan.pb';

type Duration = PaymentPlan['duration'];

@ObjectType()
export class DurationModel {
  @Field(() => String)
  private _years: string;

  @Field(() => String)
  private _months: string;

  @Field(() => String)
  private _weeks: string;

  @Field(() => String)
  private _days: string;

  @Field(() => String)
  private _hours: string;

  @Field(() => String)
  private _minutes: string;

  @Field(() => String)
  private _seconds: string;

  @Field(() => String)
  private _milliseconds: string;

  @Field(() => String)
  private _microseconds: string;

  @Field(() => String)
  private _nanoseconds: string;

  @Field(() => String)
  private _sign: string;

  @Field(() => Number)
  years: number;

  @Field(() => Number)
  months: number;

  @Field(() => Number)
  weeks: number;

  @Field(() => Number)
  days: number;

  @Field(() => Number)
  hours: number;

  @Field(() => Number)
  minutes: number;

  @Field(() => Number)
  seconds: number;

  @Field(() => Number)
  milliseconds: number;

  @Field(() => Number)
  microseconds: number;

  @Field(() => Number)
  nanoseconds: number;

  @Field(() => Number)
  sign: number;

  @Field(() => Boolean)
  blank: boolean;

  @HideField()
  toJSON: () => string;
}

@ObjectType()
export class PaymentPlanModel {
  @Field(() => ID!)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => PaymentInvoiceModel)
  invoices: PaymentInvoiceModel[];

  // @Field(() => DurationModel)
  // duration: DurationModel;
}

@InputType()
export class CreatePaymentPlanInput implements CreatePaymentPlanRequest {
  @Field(() => String)
  name: string;

  @Field(() => String)
  period: string;
}
