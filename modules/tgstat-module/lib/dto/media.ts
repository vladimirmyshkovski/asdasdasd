import { IsString } from 'class-validator';

export class Media {
  @IsString()
  media_type: string;

  @IsString()
  caption: string;
}
