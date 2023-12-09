export declare const addChannelResponse: {
    status: string;
    response: {
        channelId: number;
    };
};
export declare const getChannelInfoResponse: {
    status: string;
    response: {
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
        tgstat_restrictions: {
            red_label: boolean;
            black_label: boolean;
        };
    };
};
export declare const getChannelStatResponse: {
    status: string;
    response: {
        id: number;
        title: string;
        username: string;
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
    };
};
export declare const getPostInfoResponse: {
    status: string;
    response: {
        id: number;
        date: number;
        views: number;
        link: string;
        channel_id: number;
        forwarded_from: any;
        is_deleted: number;
        text: string;
        media: {
            media_type: string;
            caption: string;
        };
    };
};
export declare const getPostStatResponse: {
    status: string;
    response: {
        viewsCount: number;
        sharesCount: number;
        commentsCount: number;
        reactionsCount: number;
        forwardsCount: number;
        mentionsCount: number;
        forwards: {
            postId: string;
            postLink: string;
            postDate: number;
            channelId: number;
        }[];
        mentions: any[];
        views: ({
            date: string;
            viewsGrowth: string;
        } | {
            date: string;
            viewsGrowth: number;
        })[];
    };
};
