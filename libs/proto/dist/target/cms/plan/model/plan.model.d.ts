import type { Plan } from '../../cms.interfaces';
import { PublicationModel } from '../../publication/model';
import { CreatePlanRequest } from '../../plan.pb';
import { TelegramChannelModel } from '../../../telegram/model';
export declare class PlanModel implements Plan {
    id: string;
    name: string;
    channelId: string;
    channel: TelegramChannelModel;
    publications: Array<PublicationModel>;
    createdAt: Date;
    updatedAt: Date;
    startAt: Date;
    startDate: Date;
    endAt: Date;
    endDate: Date;
    isDeleted: boolean;
    totalPublicationsCount: number;
    archivedPublicationsCount: number;
    createdPublicationsCount: number;
    planedPublicationsCount: number;
    publishedPublicationsCount: number;
    totalPublications: PublicationModel[];
    archivedPublications: [];
    createdPublications: [];
    canceledPublications: PublicationModel[];
    planedPublications: PublicationModel[];
    publishedPublications: PublicationModel[];
    completedPublications: PublicationModel[];
}
export declare class CreatePlanInput implements CreatePlanRequest {
    name: string;
    channelId: string;
    startAt: Date;
    endAt: Date;
}
