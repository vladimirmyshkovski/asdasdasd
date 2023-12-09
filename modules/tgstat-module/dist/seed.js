"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPostStatResponse = exports.getPostInfoResponse = exports.getChannelStatResponse = exports.getChannelInfoResponse = exports.addChannelResponse = void 0;
exports.addChannelResponse = {
    status: 'ok',
    response: {
        channelId: 1,
    },
};
exports.getChannelInfoResponse = {
    status: 'ok',
    response: {
        id: 321,
        link: 't.me/varlamov',
        username: '@varlamov',
        title: 'Varlamov.ru',
        about: 'Илья Варламов. Make Russia warm again! ...',
        category: 'Блоги',
        country: 'Россия',
        language: 'Русский',
        image100: '//static.tgstat.ru/public/images/channels/_100/ca/caf1a3dfb505ffed0d024130f58c5cfa.jpg',
        image640: '//static.tgstat.ru/public/images/channels/_0/ca/caf1a3dfb505ffed0d024130f58c5cfa.jpg',
        participants_count: 154800,
        tgstat_restrictions: {
            red_label: true,
            black_label: true,
        },
    },
};
exports.getChannelStatResponse = {
    status: 'ok',
    response: {
        id: 118,
        title: 'РИА Новости',
        username: '@rian_ru',
        participants_count: 2048184,
        avg_post_reach: 541540,
        adv_post_reach_12h: 475712,
        adv_post_reach_24h: 554476,
        adv_post_reach_48h: 580952,
        err_percent: 26.4,
        daily_reach: 35496444,
        ci_index: 8737.68,
        mentions_count: 171477,
        forwards_count: 472536,
        mentioning_channels_count: 18740,
    },
};
exports.getPostInfoResponse = {
    status: 'ok',
    response: {
        id: 1002665528,
        date: 1523019187,
        views: 9736,
        link: 't.me/tg_analytics/130',
        channel_id: 53248,
        forwarded_from: null,
        is_deleted: 0,
        text: 'Хотите узнать кто репостнул или поделился ссылкой на публикацию и при этом не выходить из любимого Телеграмчика — просто перешлите публикацию нашему боту @TGStat_Bot',
        media: {
            media_type: 'mediaPhoto',
            caption: '',
        },
    },
};
exports.getPostStatResponse = {
    status: 'ok',
    response: {
        viewsCount: 157210,
        sharesCount: 723,
        commentsCount: 1,
        reactionsCount: 7452,
        forwardsCount: 3,
        mentionsCount: 0,
        forwards: [
            {
                postId: '26784773903',
                postLink: 't.me/LEGION_URAL/726365',
                postDate: 1659673815,
                channelId: 12337001,
            },
            {
                postId: '26778706543',
                postLink: 't.me/moyvictortsoy/983',
                postDate: 1659645896,
                channelId: 11015249,
            },
            {
                postId: '26776890651',
                postLink: 't.me/p0pizdelki/453004',
                postDate: 1659645701,
                channelId: 4186970,
            },
        ],
        mentions: [],
        views: [
            {
                date: '2022-08-04',
                viewsGrowth: '21043',
            },
            {
                date: '2022-08-05',
                viewsGrowth: '110890',
            },
            {
                date: '2022-08-06',
                viewsGrowth: '15774',
            },
            {
                date: '2022-08-07',
                viewsGrowth: '6734',
            },
            {
                date: '2022-08-08',
                viewsGrowth: 2769,
            },
        ],
    },
};
