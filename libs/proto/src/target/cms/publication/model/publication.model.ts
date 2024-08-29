import { Field, HideField, ID, InputType, Int, ObjectType } from '@nestjs/graphql';
import type {
  Publication,
  PublicationStatus,
  PublicationJob,
  PublicationActionOrder,
  PublicationActionOrderStatus,
  PublicationActionOrderExecution
} from '../../cms.interfaces';
import { PlanModel } from '../../plan/model';
import { CreatePublicationRequest } from '../../publication.pb';
import { ContentModel } from '../../content/model';
import { TelegramChannelModel } from '../../../telegram/model';

@ObjectType()
export class PublicationModel implements Publication {
  @Field((type) => String)
  id: string;

  @Field((type) => PlanModel)
  plan: PlanModel;

  @Field((type) => String)
  status: PublicationStatus;

  @Field((type) => PublicationJobModel)
  jobs: Array<PublicationJob>;

  @Field((type) => Boolean)
  isDeleted: boolean;

  @Field((type) => ContentModel, { nullable: true })
  content: ContentModel;

  @Field((type) => String, { nullable: true })
  channelId: string;

  @Field((type) => TelegramChannelModel, { nullable: true })
  channel: TelegramChannelModel;

  @Field((type) => String, { nullable: true })
  postId: string;

  @Field((type) => Date, { nullable: true })
  startDate?: Date;

  @Field((type) => Date, { nullable: true })
  endDate?: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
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
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  jobId: string;

  @Field((type) => Date, { nullable: true })
  startDate: Date;

  @Field((type) => Date, { nullable: true })
  endDate: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  startAt: Date;

  @Field((type) => Date, { nullable: true })
  endAt: Date;

  @Field((type) => Boolean!)
  isDeleted: boolean;
}

@ObjectType()
export class PublicationActionOrderExecutionModel implements PublicationActionOrderExecution {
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

  @Field((type) => PriceModel, { nullable: true })
  price: PriceModel;
}

@ObjectType()
export class PublicationActionOrderModel implements PublicationActionOrder {
  @Field((type) => ID!)
  id: string;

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

  @Field((type) => Number)
  count: number;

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

  @HideField()
  publication: Publication;
}

@InputType()
export class CreatePublicationInput implements CreatePublicationRequest {
  @Field((type) => String!)
  planId: string;

  @HideField()
  postId: string;

  @Field((type) => String!)
  contentId: string;

  @Field((type) => String!)
  channelId: string;

  @Field((type) => String!, { nullable: true })
  startDate: string;

  @Field((type) => String!, { nullable: true })
  endDate: string;
}

@ObjectType()
class PriceModel {
  @Field((type) => String)
  id: string;
  @Field((type) => CurrencyModel)
  currency: CurrencyModel;
  @Field((type) => String)
  value: string;
}

@ObjectType()
class CurrencyModel {
  @Field((type) => String)
  id: string;
  @Field((type) => String)
  name: string;
  @Field((type) => String)
  symbol: string;
}
