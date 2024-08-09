import type { TelegramApp } from '../telegram.interfaces';
import { TelegramChannelModel } from './channel.model';
export declare class TelegramAppModel implements TelegramApp {
    id: string;
    account: string;
    apiHash: string;
    apiId: string;
    active: boolean;
    password: string;
    phone: string;
    phoneCodeHash: string;
    sessionString: string;
    channels: TelegramChannelModel[];
    createdAt: Date;
    updatedAt: Date;
    isDeleted: boolean;
}
export declare class CreateTelegramAppInput {
    name: string;
    apiHash: string;
    apiId: string;
    phone: string;
    password: string;
}
export declare class GetTelegramAppsCountByAccountOutput {
    count: number;
}
export declare class SendCodeByIdOutput {
    sent: boolean;
    phoneCodeHash: string;
    isCodeVIaApp: boolean;
}
export declare class VerifyCodeByIdOutput {
    verified: boolean;
}
export declare class DeactivateByIdOutput {
    active: boolean;
}
export declare class AdminedPublicChannelPhotoModel {
    id: string;
    buffer: string;
}
export declare class AdminedPublicChannelModel {
    title: string;
    creator: boolean;
    date: string;
    username: string;
    channelId: string;
    accessHash: string;
    photo?: AdminedPublicChannelPhotoModel;
}
