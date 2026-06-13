import { Field, ID, Int, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class WalletEntryModel {
  @Field(() => String)
  resourceType: string;

  @Field(() => Int)
  availableAmount: number;

  @Field(() => Int)
  lockedAmount: number;

  @Field(() => Int)
  expiresAtUnix: number;
}

@ObjectType()
export class WalletResponseModel {
  @Field(() => [WalletEntryModel])
  entries: WalletEntryModel[];
}

@ObjectType()
export class LedgerEntryModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  type: string;

  @Field(() => String)
  resourceType: string;

  @Field(() => Int)
  amount: number;

  @Field(() => Int)
  createdAtUnix: number;

  @Field(() => String)
  relatedTaskId: string;

  @Field(() => String)
  relatedInvoiceId: string;
}

@ObjectType()
export class LedgerResponseModel {
  @Field(() => [LedgerEntryModel])
  entries: LedgerEntryModel[];
}

@ObjectType()
export class ResourceResponseModel {
  @Field(() => Boolean)
  allowed: boolean;

  @Field(() => String)
  chargingMode: string;

  @Field(() => String)
  reason: string;
}

@ObjectType()
export class EscrowResponseModel {
  @Field(() => Boolean)
  locked: boolean;

  @Field(() => String)
  escrowTransactionId: string;
}

@ObjectType()
export class InvoiceResponseModel {
  @Field(() => String)
  invoiceId: string;

  @Field(() => String)
  payAddress: string;

  @Field(() => Int)
  payAmountCents: number;

  @Field(() => String)
  paymentId: string;
}

@ObjectType()
export class GrantedResourceModel {
  @Field(() => String)
  resourceType: string;

  @Field(() => Int)
  volume: number;

  @Field(() => Int)
  expiresAtUnix: number;
}

@ObjectType()
export class ActivationResponseModel {
  @Field(() => String)
  subscriptionId: string;

  @Field(() => [GrantedResourceModel])
  granted: GrantedResourceModel[];
}

@ObjectType()
export class PayoutResponseModel {
  @Field(() => Boolean)
  paid: boolean;

  @Field(() => String)
  payoutTransactionId: string;
}

@ObjectType()
export class BillingPlanModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  displayName: string;

  @Field(() => Int)
  priceUsdCents: number;

  @Field(() => Boolean)
  isActive: boolean;
}
