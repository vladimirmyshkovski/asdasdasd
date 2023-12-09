import { IsString } from 'class-validator';

export class Currency {
  @IsString()
  name: string;

  @IsString()
  symbol: string;
}
