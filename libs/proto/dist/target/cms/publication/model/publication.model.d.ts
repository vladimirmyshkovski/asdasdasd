import type { Publication, PublicationStatus, PublicationJob, PublicationActionOrder, PublicationActionOrderStatus, PublicationActionOrderExecution } from '../../cms.interfaces';
import { PlanModel } from '../../plan/model';
import { CreatePublicationRequest } from '../../publication.pb';
import { ContentModel } from '../../content/model';
import { TelegramChannelModel } from '../../../telegram/model';
export declare class PublicationModel implements Publication {
    id: string;
    plan: PlanModel;
    status: PublicationStatus;
    jobs: Array<PublicationJob>;
    isDeleted: boolean;
    content: ContentModel;
    channelId: string;
    channel: TelegramChannelModel;
    postId: string;
    startDate?: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
    startAt: Date;
    endAt: Date;
    orders: PublicationActionOrderModel[];
    totalOrdersCount: number;
    archivedOrdersCount: number;
    createdOrdersCount: number;
    processedOrdersCount: number;
    completedOrdersCount: number;
    canceledOrdersCount: number;
    archivedOrders: PublicationActionOrderModel[];
    canceledOrders: PublicationActionOrderModel[];
    completedOrders: PublicationActionOrderModel[];
    createdOrders: PublicationActionOrderModel[];
    processedOrders: PublicationActionOrderModel[];
}
export declare class PublicationJobModel implements PublicationJob {
    id: string;
    jobId: string;
    startDate: Date;
    endDate: Date;
    updatedAt: Date;
    createdAt: Date;
    startAt: Date;
    endAt: Date;
    isDeleted: boolean;
}
export declare class PublicationActionOrderExecutionModel implements PublicationActionOrderExecution {
    id: string;
    telegramAppId: string;
    status: PublicationActionOrderStatus;
    updatedAt: Date;
    createdAt: Date;
    startAt: Date;
    endAt: Date;
    isDeleted: boolean;
    order: PublicationActionOrderModel;
    price: PriceModel;
}
export declare class PublicationActionOrderModel implements PublicationActionOrder {
    id: string;
    totalExecutions: PublicationActionOrderExecutionModel[];
    archivedExecutions: PublicationActionOrderExecutionModel[];
    createdExecutions: PublicationActionOrderExecutionModel[];
    canceledExecutions: PublicationActionOrderExecutionModel[];
    processedExecutions: PublicationActionOrderExecutionModel[];
    completedExecutions: PublicationActionOrderExecutionModel[];
    count: number;
    totalExecutionsCount: number;
    archivedExecutionsCount: number;
    createdExecutionsCount: number;
    canceledExecutionsCount: number;
    completedExecutionsCount: number;
    processedExecutionsCount: number;
    status: PublicationActionOrderStatus;
    updatedAt: Date;
    createdAt: Date;
    startAt: Date;
    endAt: Date;
    isDeleted: boolean;
    completed: boolean;
    executions: PublicationActionOrderExecutionModel[];
    publication: Publication;
}
export declare class CreatePublicationInput implements CreatePublicationRequest {
    planId: string;
    postId: string;
    contentId: string;
    channelId: string;
    startDate: string;
    endDate: string;
}
declare class PriceModel {
    id: string;
    currency: CurrencyModel;
    value: string;
}
declare class CurrencyModel {
    id: string;
    name: string;
    symbol: string;
}
export {};
