import { IsString } from 'class-validator';

export class Recipient {
  /**
   * Идентификатор субаккаунта.
   * Используется для разделения потоков платежей в рамках одного аккаунта.
   */
  @IsString()
  gateway_id: string;

  /**
   * Идентификатор магазина в ЮKassa.
   */
  @IsString()
  account_id: string;
}
