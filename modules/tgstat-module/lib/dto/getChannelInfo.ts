import { IsNumber, IsString } from 'class-validator';

export class Restrictions {
  @IsString()
  red_label: boolean;

  @IsString()
  black_label: boolean;
}

export class GetChannelInfoSuccessResponseDto {
  @IsNumber()
  id: number;

  @IsString()
  link: string;

  @IsString()
  username: string;

  @IsString()
  title: string;

  @IsString()
  about: string;

  @IsString()
  category: string;

  @IsString()
  country: string;

  @IsString()
  language: string;

  @IsString()
  image100: string;

  @IsString()
  image640: string;

  @IsNumber()
  participants_count: number;

  tgstat_restrictions: Restrictions;
}

export class GetChannelInfoResponseDto {
  @IsString()
  status: string;

  response: GetChannelInfoSuccessResponseDto;
}

export class GetChannelInfoRequestDto {
  @IsString()
  channelId: string;
}
