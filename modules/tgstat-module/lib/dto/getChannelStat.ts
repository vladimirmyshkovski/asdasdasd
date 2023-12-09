import { IsDecimal, IsNumber, IsString } from 'class-validator';

export class GetChannelStatsSuccessResponseDto {
  /**
   * Внутренний ID канала в TGStat
   */
  @IsNumber()
  id: number;

  /**
   * Username канала
   */
  @IsString()
  username: string;

  /**
   * Наименование канала
   */
  @IsString()
  title: string;

  /**
   * Количество подписчиков канала на момент запроса
   */
  @IsNumber()
  participants_count: number;

  /**
   * Средний охват публикации
   */
  @IsNumber()
  avg_post_reach: number;

  /**
   * Средний рекламный охват публикации за 12 часов
   */
  @IsNumber()
  adv_post_reach_12h: number;

  /**
   * Средний рекламный охват публикации за 24 часа
   */
  @IsNumber()
  adv_post_reach_24h: number;

  /**
   * Средний рекламный охват публикации за 48 часов
   */
  @IsNumber()
  adv_post_reach_48h: number;

  /**
   * Процент вовлеченности подписчиков (ERR %)
   */
  @IsDecimal()
  err_percent: number;

  /**
   * Cуммарный дневной охват
   */
  @IsNumber()
  daily_reach: number;
  /**
   * Индекс цитирования (ИЦ)
   */
  @IsDecimal()
  ci_index: number; //

  /**
   * Количество упоминаний канала в других каналах
   */
  @IsNumber()
  mentions_count: number;

  /**
   * Количество репостов в другие каналы
   */
  @IsNumber()
  forwards_count: number;

  /**
   * Количество каналов, упоминающих данный канал
   */
  @IsNumber()
  mentioning_channels_count: number;
}

export class GetChannelStatResponseDto {
  @IsString()
  status: string;
  response: GetChannelStatsSuccessResponseDto;
}

export class GetChannelStatRequestDto {
  @IsString()
  channelId: string;
}
