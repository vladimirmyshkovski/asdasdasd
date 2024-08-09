import { TelegramChannel } from '../telegram.interfaces';
import { TelegramAppModel } from './app.model';
import { UpdateTelegramChannelByIdRequest } from '../channel.pb';
export declare class TelegramChannelModel implements TelegramChannel {
    id: string;
    app: TelegramAppModel;
    channel: TelegramChannelModel;
    account: string;
    username: string;
    accessHash: string;
    raw: string;
    selected: boolean;
    channelId: string;
    createdAt: Date;
    updatedAt: Date;
    isDeleted: boolean;
}
export declare class CreateTelegramChannelsInput {
    account: string;
    channels: CreateTelegramChannelByIdInput[];
}
export declare class CreateTelegramChannelsOutput {
    channels: CreateTelegramChannelByIdOutput[];
}
export declare class GetTelegramChannelsCountByAccountOutput {
    count: number;
}
export declare class CreateTelegramChannelByIdInput {
    appId: string;
    username: string;
    selected: false;
    accessHash: string;
    raw: string;
    channelId: string;
}
export declare class CreateTelegramChannelByIdOutput {
    id: string;
    username: string;
}
export declare class UpdateTelegramChannelByIdInput implements UpdateTelegramChannelByIdRequest {
    id: string;
    appId: string;
    account: string;
    username: string;
    accessHash: string;
    active: boolean;
    raw: string;
    selected: boolean;
    channelId: string;
}
