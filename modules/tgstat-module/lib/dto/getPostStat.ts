import { IsNumber, IsString } from 'class-validator';

export class View {
  @IsString()
  date: string;
  @IsString()
  viewsGrowth: string;
}

export class Forward {
  @IsNumber()
  postId: number;

  @IsString()
  postLink: string;

  @IsNumber()
  postDate: number;

  @IsNumber()
  channelId: number;
}

export class GetPostStatSuccessResponseDto {
  @IsNumber()
  viewsCount: number; // # Количество просмотров на момент запроса

  @IsNumber()
  sharesCount: number; // Количество пересылок публикации (включая пересылки в личные сообщения)

  @IsNumber()
  commentsCount: number; // Количество комментариев к публикации

  @IsNumber()
  reactionsCount: number; // Количество реакций к публикации

  @IsNumber()
  forwardsCount: number; // Количество репостов публикации в другие каналы

  @IsNumber()
  mentionsCount: number; // Количество упоминаний публикации в других каналах по ссылке вида t.me/username/123
  forwards: Forward[]; // Массив со списком репостов
  mentions: any[]; // # Массив со списком упоминаний
  views: View[]; // Массив с динамикой по росту количества просмотров (за первые 15 дней после публикации)
}

export class GetPostStatResponseDto {
  @IsString()
  status: string;
  response: GetPostStatSuccessResponseDto;
}

export class GetPostStatRequestDto {
  @IsString()
  postId: string;

  @IsString()
  group?: string;
}
