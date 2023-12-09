import { IsString } from 'class-validator';

export class Passenger {
  /**
   * Имя пассажира. Необходимо использовать латинские буквы,
   * например SERGEI.
   */
  @IsString()
  first_name: string;

  /**
   * Фамилия пассажира. Необходимо использовать латинские буквы,
   * например IVANOV.
   */
  @IsString()
  last_name: string;
}
