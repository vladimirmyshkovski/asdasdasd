import { IsNumber, IsString } from 'class-validator';
import { Media } from './media';

export class GetPostInfoSuccessResponseDto {
  @IsNumber()
  id: number;

  @IsNumber()
  date: number;

  @IsNumber()
  views: number;

  @IsString()
  link: string;

  @IsNumber()
  channel_id: number;

  forwarded_from: null;

  @IsNumber()
  is_deleted: number;

  @IsString()
  text: string;

  media: Media;
}

export class GetPostInfoResponseDto {
  @IsString()
  status: string;
  response: GetPostInfoSuccessResponseDto;
}

export class GetPostInfoRequestDto {
  @IsString()
  postId: string;
}
