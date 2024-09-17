import { Field, HideField, ID, InputType, ObjectType } from '@nestjs/graphql';
import {
  Publication,
  PublicationStatus,
  PublicationJob,
  PublicationActionOrderExecution,
  PublicationActionOrderStatus,
  PublicationActionOrder,
} from '@kvads/proto/dist/target/cms/cms.interfaces';
import { CreatePublicationRequest } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { PlanModel } from '../../plan/models';
import { ContentModel } from '../../content/models';
import { TelegramChannelModel } from '../../../telegram/channel/models';
import { PaymentAmountModel } from '../../../payment/amount';

@ObjectType()
export class PublicationModel implements Publication {
  @Field(() => ID!)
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

  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  orders: PublicationActionOrderModel[];

  @Field((type) => Number, { nullable: true })
  totalOrdersCount: number;

  @Field((type) => Number, { nullable: true })
  archivedOrdersCount: number;

  @Field((type) => Number, { nullable: true })
  createdOrdersCount: number;

  @Field((type) => Number, { nullable: true })
  processedOrdersCount: number;

  @Field((type) => Number, { nullable: true })
  completedOrdersCount: number;

  @Field((type) => Number, { nullable: true })
  canceledOrdersCount: number;

  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  archivedOrders: PublicationActionOrderModel[];
  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  canceledOrders: PublicationActionOrderModel[];
  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  completedOrders: PublicationActionOrderModel[];
  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  createdOrders: PublicationActionOrderModel[];
  @Field((type) => [PublicationActionOrderModel], { nullable: true })
  processedOrders: PublicationActionOrderModel[];
}

@ObjectType()
export class PublicationJobModel implements PublicationJob {
  @Field(() => ID!)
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

  @Field(() => Boolean!)
  isDeleted: boolean;
}

@ObjectType()
export class PublicationActionOrderModel implements PublicationActionOrder {
  @Field((type) => ID!)
  id: string;

  @Field((type) => Number)
  count: number;

  @Field((type) => String, { nullable: true })
  status: PublicationActionOrderStatus;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Boolean, { nullable: true })
  isDeleted: boolean;

  @Field((type) => Boolean, { nullable: true })
  completed: boolean;

  @Field((type) => PublicationActionOrderExecutionModel, { nullable: true })
  executions: PublicationActionOrderExecutionModel[];

  @Field((type) => PublicationModel, { nullable: true })
  publication: PublicationModel;

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  totalExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  archivedExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  createdExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  canceledExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  processedExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => [PublicationActionOrderExecutionModel], { nullable: true })
  completedExecutions: PublicationActionOrderExecutionModel[];

  @Field((type) => Number, { nullable: true })
  totalExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  archivedExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  createdExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  canceledExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  completedExecutionsCount: number;

  @Field((type) => Number, { nullable: true })
  processedExecutionsCount: number;

  @Field(() => ID!)
  amountId: string;

  @Field(() => ID!)
  amount: PaymentAmountModel;
}

/*
@ObjectType()
class CurrencyModel {
  @Field((type) => String)
  id: string;
  @Field((type) => String)
  name: string;
  @Field((type) => String)
  symbol: string;
}
*/

/*
@ObjectType()
class PriceModel {
  @Field((type) => String)
  id: string;
  @Field((type) => CurrencyModel)
  currency: CurrencyModel;
  @Field((type) => String)
  value: string;
}
*/

@ObjectType()
export class PublicationActionOrderExecutionModel
  implements PublicationActionOrderExecution
{
  @Field((type) => ID!)
  id: string;

  @Field((type) => String!)
  telegramAppId: string;

  @Field((type) => String, { nullable: true })
  status: PublicationActionOrderStatus;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Boolean, { nullable: true })
  isDeleted: boolean;

  @Field((type) => PublicationActionOrderModel, { nullable: true })
  order: PublicationActionOrderModel;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field(() => String!)
  planId: string;

  @HideField()
  postId: string;

  @Field(() => String!)
  contentId: string;

  @Field(() => String!)
  channelId: string;

  @Field(() => String!, { nullable: true })
  startDate?: string;

  @Field(() => String!, { nullable: true })
  endDate?: string;
}

@InputType()
export class UpdatePublicationInput extends CreatePublicationInput {
  @Field(() => ID!)
  id: string;
}

@ObjectType()
export class DeletePublicationOutput {
  @Field(() => ID!)
  id: string;
}
