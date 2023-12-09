import { IsString, IsArray } from 'class-validator';
import { Settlement } from './settlement';

export class Deal {
  @IsString()
  id: string;

  @IsArray()
  settlements: Settlement[];
}
