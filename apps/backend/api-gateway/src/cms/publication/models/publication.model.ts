import { Field, HideField, ID, InputType, ObjectType } from '@nestjs/graphql';
import {
  Platform,
  Publication,
  PublicationActionOrder,
  PublicationActionOrderExecution,
  PublicationActionOrderStatus,
  PublicationJob,
  PublicationStatus,
} from '@proto/cms/cms.interfaces';
import { CreatePublicationRequest } from '@proto/cms/publication/publication.pb';
import { PlanModel } from '../../plan/models';
import { ContentModel } from '../../content/models';
import { TelegramChannelModel } from '../../../telegram/channel/models';
import { PaymentAmountModel } from '../../../payment/amount';

@ObjectType()
export class ActorGraphQLModel {
  @Field(() => String)
  platform: string;

  @Field(() => String)
  actorId: string;
}

@ObjectType()
export class PublicationModel implements Publication {
  organizationId: string;
  @Field(() => ID)
  id: string;

  @Field(() => PlanModel)
  plan: PlanModel;

  @Field(() => String)
  status: PublicationStatus;

  @Field(() => PublicationJobModel)
  jobs: Array<PublicationJob>;

  @Field(() => Boolean)
  isDeleted: boolean;

  @Field(() => ContentModel, { nullable: true })
  content: ContentModel;

  @Field(() => String, { nullable: true })
  channelId: string;

  @Field(() => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field(() => String, { nullable: true })
  postId: string;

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

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  orders: PublicationActionOrderModel[];

  @Field(() => Number, { nullable: true })
  totalOrdersCount: number;

  @Field(() => Number, { nullable: true })
  archivedOrdersCount: number;

  @Field(() => Number, { nullable: true })
  createdOrdersCount: number;

  @Field(() => Number, { nullable: true })
  processedOrdersCount: number;

  @Field(() => Number, { nullable: true })
  completedOrdersCount: number;

  @Field(() => Number, { nullable: true })
  canceledOrdersCount: number;

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  archivedOrders: PublicationActionOrderModel[];

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  canceledOrders: PublicationActionOrderModel[];

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  completedOrders: PublicationActionOrderModel[];

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  createdOrders: PublicationActionOrderModel[];

  @Field(() => [PublicationActionOrderModel], { nullable: true })
  processedOrders: PublicationActionOrderModel[];
}

@ObjectType()
export class PublicationJobModel implements PublicationJob {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  jobId: string;

  @Field(() => Date, { nullable: true })
  startDate: Date;

  @Field(() => Date, { nullable: true })
  endDate: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;

  @Field(() => Boolean)
  isDeleted: boolean;
}

@ObjectType()
export class PublicationActionOrderModel implements PublicationActionOrder {
  @Field(() => ID)
  id: string;

  @Field(() => Number)
  count: number;

  @Field(() => String, { nullable: true })
  status: PublicationActionOrderStatus;

  @Field(() => String, { nullable: true })
  kind?: string;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;

  @Field(() => Date, { nullable: true })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true })
  endDate?: Date | null;

  @Field(() => Boolean, { nullable: true })
  isDeleted: boolean;

  @Field(() => Boolean, { nullable: true })
  completed: boolean;

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  executions: PublicationActionOrderExecutionModel[];

  @Field(() => PublicationModel, { nullable: true })
  publication: PublicationModel;

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  totalExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  archivedExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  createdExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  canceledExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  processedExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => [PublicationActionOrderExecutionModel], { nullable: true })
  completedExecutions: PublicationActionOrderExecutionModel[];

  @Field(() => Number, { nullable: true })
  totalExecutionsCount: number;

  @Field(() => Number, { nullable: true })
  archivedExecutionsCount: number;

  @Field(() => Number, { nullable: true })
  createdExecutionsCount: number;

  @Field(() => Number, { nullable: true })
  canceledExecutionsCount: number;

  @Field(() => Number, { nullable: true })
  completedExecutionsCount: number;

  @Field(() => Number, { nullable: true })
  processedExecutionsCount: number;

  @Field(() => ID)
  amountId: string;

  @Field(() => ID)
  amount: PaymentAmountModel;
}

@ObjectType()
export class PublicationActionOrderExecutionModel implements PublicationActionOrderExecution {
  @Field(() => ID)
  id: string;

  // EdgeDB-level field exposed via cms.interfaces. The proto
  // PublicationActionOrderExecution (publication.pb) does not declare it,
  // but the GraphQL schema mirrors the EdgeDB type.
  @Field(() => String)
  telegramAppId: string;

  @Field(() => ActorGraphQLModel, { nullable: true })
  actor: { platform: Platform; actorId: string } | null;

  @Field(() => String, { nullable: true })
  status: PublicationActionOrderStatus;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  startAt: Date;

  @Field(() => Date, { nullable: true })
  endAt: Date;

  @Field(() => Date, { nullable: true })
  startDate?: Date | null;

  @Field(() => Date, { nullable: true })
  endDate?: Date | null;

  @Field(() => Boolean, { nullable: true })
  isDeleted: boolean;

  @Field(() => PublicationActionOrderModel, { nullable: true })
  order: PublicationActionOrderModel;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field(() => String)
  planId: string;

  @HideField()
  postId: string;

  @Field(() => String)
  contentId: string;

  @Field(() => String)
  channelId: string;

  @Field(() => String, { nullable: true })
  startDate?: string;

  @Field(() => String, { nullable: true })
  endDate?: string;
}

@InputType()
export class UpdatePublicationInput extends CreatePublicationInput {
  @Field(() => ID)
  id: string;
}

@ObjectType()
export class DeletePublicationOutput {
  @Field(() => ID)
  id: string;
}
