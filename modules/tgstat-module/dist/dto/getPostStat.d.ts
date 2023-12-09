export declare class View {
    date: string;
    viewsGrowth: string;
}
export declare class Forward {
    postId: number;
    postLink: string;
    postDate: number;
    channelId: number;
}
export declare class GetPostStatSuccessResponseDto {
    viewsCount: number;
    sharesCount: number;
    commentsCount: number;
    reactionsCount: number;
    forwardsCount: number;
    mentionsCount: number;
    forwards: Forward[];
    mentions: any[];
    views: View[];
}
export declare class GetPostStatResponseDto {
    status: string;
    response: GetPostStatSuccessResponseDto;
}
export declare class GetPostStatRequestDto {
    postId: string;
    group?: string;
}
