export const addChannelResponse = {
  status: 'ok',
  response: {
    channelId: 1,
  },
};
export const getChannelInfoResponse = {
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
    image100:
      '//static.tgstat.ru/public/images/channels/_100/ca/caf1a3dfb505ffed0d024130f58c5cfa.jpg',
    image640:
      '//static.tgstat.ru/public/images/channels/_0/ca/caf1a3dfb505ffed0d024130f58c5cfa.jpg',
    participants_count: 154800,
    tgstat_restrictions: {
      // # ограничения, наложенные на канал (если ограничений нет - будет возвращен пустой массив)
      red_label: true, // # канал помечен красной меткой (за накрутку) на TGStat.ru
      black_label: true, // # канал помечен черной меткой (за мошенничество) на TGStat.ru
    },
  },
};
export const getChannelStatResponse = {
  status: 'ok',
  response: {
    id: 118, // # Внутренний ID канала в TGStat
    title: 'РИА Новости', // # Наименование канала
    username: '@rian_ru', // # Username канала
    participants_count: 2048184, // # Количество подписчиков канала на момент запроса
    avg_post_reach: 541540, // # Средний охват публикации
    adv_post_reach_12h: 475712, // # Средний рекламный охват публикации за 12 часов
    adv_post_reach_24h: 554476, // # Средний рекламный охват публикации за 24 часа
    adv_post_reach_48h: 580952, // # Средний рекламный охват публикации за 48 часов
    err_percent: 26.4, // # Процент вовлеченности подписчиков (ERR %)
    daily_reach: 35496444, // # Cуммарный дневной охват
    ci_index: 8737.68, // # Индекс цитирования (ИЦ)
    mentions_count: 171477, // # Количество упоминаний канала в других каналах
    forwards_count: 472536, // # Количество репостов в другие каналы
    mentioning_channels_count: 18740, // # Количество каналов, упоминающих данный канал
  },
};
export const getPostInfoResponse = {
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
export const getPostStatResponse = {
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
