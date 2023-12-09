export declare class GetChannelStatsSuccessResponseDto {
    id: number;
    username: string;
    title: string;
    participants_count: number;
    avg_post_reach: number;
    adv_post_reach_12h: number;
    adv_post_reach_24h: number;
    adv_post_reach_48h: number;
    err_percent: number;
    daily_reach: number;
    ci_index: number;
    mentions_count: number;
    forwards_count: number;
    mentioning_channels_count: number;
}
export declare class GetChannelStatResponseDto {
    status: string;
    response: GetChannelStatsSuccessResponseDto;
}
export declare class GetChannelStatRequestDto {
    channelId: string;
}
