import {
  Field,
  HideField,
  ID,
  InputType,
  Int,
  ObjectType,
} from '@nestjs/graphql';
import { PublicationEmoji } from '@proto/cms/cms.interfaces';
import {
  CreatePublicationEmojisOrderExecutionRequest,
  CreatePublicationEmojisOrderRequest,
  CreatePublicationJoinsOrderExecutionRequest,
  CreatePublicationJoinsOrderRequest,
  CreatePublicationViewsOrderExecutionRequest,
  CreatePublicationViewsOrderRequest,
} from '@proto/cms/order/order.pb';

@ObjectType()
export class PublicationEmojiModel implements PublicationEmoji {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  emoji: string;

  @Field(() => Date)
  startAt: Date;

  @Field(() => Date)
  endAt: Date;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date)
  updatedAt: Date;

  @Field(() => Date)
  deletedAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;
}

@InputType()
export class PublicationEmojiInput {
  @Field(() => String)
  emoji: string;
}

@InputType()
export class ActorInput {
  @Field(() => String)
  platform: 'Telegram' | 'YouTube';

  @Field(() => String)
  actorId: string;
}

@InputType()
export class CreatePublicationJoinsOrderInput implements CreatePublicationJoinsOrderRequest {
  @Field(() => ID)
  publicationId: string;

  @Field(() => Number)
  count: number;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;

  @Field(() => String, { nullable: true })
  idempotencyKey?: string;

  @HideField()
  amountId: string;

  @Field(() => String)
  paymentCurrencyId: string;

  @Field(() => Int)
  paymentAmountValue: number;
}

@InputType()
export class CreatePublicationJoinsOrderExecutionInput implements CreatePublicationJoinsOrderExecutionRequest {
  @Field(() => ID)
  orderId: string;

  @Field(() => ActorInput)
  actor: ActorInput;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;
}

@InputType()
export class CreatePublicationViewsOrderInput implements CreatePublicationViewsOrderRequest {
  @Field(() => ID)
  publicationId: string;

  @Field(() => Number)
  count: number;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;

  @Field(() => String, { nullable: true })
  idempotencyKey?: string;

  @HideField()
  amountId: string;

  @Field(() => String)
  paymentCurrencyId: string;

  @Field(() => Int)
  paymentAmountValue: number;
}

@InputType()
export class CreatePublicationViewsOrderExecutionInput implements CreatePublicationViewsOrderExecutionRequest {
  @Field(() => ID)
  orderId: string;

  @Field(() => ActorInput)
  actor: ActorInput;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;
}

@InputType()
export class CreatePublicationEmojisOrderInput implements CreatePublicationEmojisOrderRequest {
  @Field(() => ID)
  publicationId: string;

  @Field(() => Number)
  count: number;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;

  @Field(() => PublicationEmojiInput)
  emoji: PublicationEmojiInput;

  @Field(() => String, { nullable: true })
  idempotencyKey?: string;

  @HideField()
  amountId: string;

  @Field(() => String)
  paymentCurrencyId: string;

  @Field(() => Int)
  paymentAmountValue: number;
}

@InputType()
export class UpdatePublicationOrderInput {
  @Field(() => ID)
  id: string;

  /** Absent or empty keeps the stored value. */
  @Field(() => String, { nullable: true })
  startDate?: string;

  @Field(() => String, { nullable: true })
  endDate?: string;
}

@InputType()
export class UpdatePublicationOrderExecutionInput {
  @Field(() => ID)
  id: string;

  /** Absent or empty keeps the stored actor. */
  @Field(() => ActorInput, { nullable: true })
  actor?: ActorInput;

  /** Absent or empty keeps the stored value. */
  @Field(() => String, { nullable: true })
  startDate?: string;

  @Field(() => String, { nullable: true })
  endDate?: string;
}

@InputType()
export class CreatePublicationEmojisOrderExecutionInput implements CreatePublicationEmojisOrderExecutionRequest {
  @Field(() => ID)
  orderId: string;

  @Field(() => ActorInput)
  actor: ActorInput;

  @Field(() => String)
  startDate: string;

  @Field(() => String)
  endDate: string;
}
/*
@ObjectType()
export class PublicationViewsOrderModel implements PublicationViewsOrder {
  @Field(() => ID)
  id: string;

  @Field(() => Number)
  count: number;

  @Field(() => String)
  status: PublicationActionOrderStatus;

  publication: PublicationModel;

  executions: [];

  archivedExecutions: [];

  @Field(() => Number)
  archivedExecutionsCount: number;

  canceledExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => Number)
  createdExecutionsCount: number;

  processedExecutions: [];

  @Field(() => Number)
  processedExecutionsCount: number;

  @Field(() => Number)
  canceledExecutionsCount: number;

  completedExecutions: [];

  @Field(() => Number)
  completedExecutionsCount: number;

  createdExecutions: [];

  @Field(() => Boolean)
  isDeleted: boolean;

  @Field(() => Number)
  totalExecutionsCount: number;

  @Field(() => Boolean)
  completed: boolean;

  @Field(() => Date, { nullable: true })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true })
  endDate?: Date | null;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;
}
*/
