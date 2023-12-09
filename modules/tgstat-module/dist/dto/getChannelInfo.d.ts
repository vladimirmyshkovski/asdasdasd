export declare class Restrictions {
    red_label: boolean;
    black_label: boolean;
}
export declare class GetChannelInfoSuccessResponseDto {
    id: number;
    link: string;
    username: string;
    title: string;
    about: string;
    category: string;
    country: string;
    language: string;
    image100: string;
    image640: string;
    participants_count: number;
    tgstat_restrictions: Restrictions;
}
export declare class GetChannelInfoResponseDto {
    status: string;
    response: GetChannelInfoSuccessResponseDto;
}
export declare class GetChannelInfoRequestDto {
    channelId: string;
}
