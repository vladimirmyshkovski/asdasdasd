import { IsString } from 'class-validator';

export class Leg {
  /**
   * Код аэропорта вылета по справочнику IATA, например LED.
   */
  @IsString()
  departure_airport: string;

  /**
   * Код аэропорта прилета по справочнику IATA, например AMS.
   */
  @IsString()
  destination_airport: string;

  /**
   * Дата вылета в формате YYYY-MM-DD по стандарту ISO 8601:2004.
   */
  @IsString()
  departure_date: string;

  /**
   * Код авиакомпании по справочнику IATA.
   */
  @IsString()
  carrier_code?: string;
}
