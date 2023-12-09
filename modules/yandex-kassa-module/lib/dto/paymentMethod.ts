import { IsBoolean, IsString, IsUUID } from 'class-validator';
import { Card } from './card';

export class PaymentMethod {
  /**
   * Значение — alfabank. Код способа оплаты.
   */
  @IsString()
  type: 'bank_card' | 'alfabank' | string;

  /**
   * Идентификатор способа оплаты.
   */
  @IsUUID()
  id?: string;

  /**
   * С помощью сохраненного способа оплаты можно проводить безакцептные списания.
   */
  @IsBoolean()
  saved?: boolean;

  /**
   * Название способа оплаты.
   */
  @IsBoolean()
  title?: string;

  card?: Card;

  /**
   * Логин пользователя в Альфа-Клике (привязанный телефон или дополнительный логин).
   */
  @IsString()
  login?: string;
}
