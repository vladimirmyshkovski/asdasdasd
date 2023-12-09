import { IsString } from "class-validator";

export class FraudData {
  /**
   * Номер телефона для пополнения. Не более 15 символов. Пример: 79110000000.
   * Необходим при пополнении баланса телефона .
   */
  @IsString()
  topped_up_phone?: string;
}
