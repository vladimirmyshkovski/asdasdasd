import { Passenger } from './passenger';
import { Leg } from './leg';
import { IsArray, IsString } from 'class-validator';

export class Airline {
  /**
   * Уникальный номер билета. Если при создании платежа вы уже знаете номер билета,
   * тогда ticket_number — обязательный параметр.
   * Если не знаете, тогда вместо ticket_number необходимо передать booking_reference
   * с номером бронирования.
   */
  @IsString()
  ticket_number?: string;

  /**
   * Номер бронирования. Обязателен, если не передан ticket_number.
   */
  @IsString()
  booking_reference?: string;

  @IsArray()
  passengers?: Passenger[];

  @IsArray()
  legs?: Leg[];
}
