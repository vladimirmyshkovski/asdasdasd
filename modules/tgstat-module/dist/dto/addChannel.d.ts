export declare class AddChannelRequestDto {
    channelName: string;
    country: 'ru' | string;
    language: 'russian' | string;
    category: string;
}
export declare class AddChannelResponseDto {
    status: 'pending' | 'ok' | 'error';
    error?: AddChannelErrorResponseDto;
    response?: AddChannelSuccessResponseDto;
}
export type AddChannelErrorResponseDto = 'wrong_channel_name' | 'channel_already_exist';
export declare class AddChannelSuccessResponseDto {
    channelId: 1;
}
