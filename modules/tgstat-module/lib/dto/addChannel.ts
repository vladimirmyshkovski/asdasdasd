import { IsNumber, IsString } from 'class-validator';

export class AddChannelRequestDto {
  @IsString()
  channelName: string;

  @IsString()
  country: 'ru' | string;

  @IsString()
  language: 'russian' | string;

  @IsString()
  category: string;
}

export class AddChannelResponseDto {
  @IsString()
  status: 'pending' | 'ok' | 'error';

  @IsString()
  error?: AddChannelErrorResponseDto;

  response?: AddChannelSuccessResponseDto;
}

export type AddChannelErrorResponseDto =
  | 'wrong_channel_name'
  | 'channel_already_exist';

export class AddChannelSuccessResponseDto {
  @IsNumber()
  channelId: 1;
}
