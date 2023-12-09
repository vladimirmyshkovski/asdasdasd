import { IsString } from 'class-validator';
import { Amount } from './amount';

export class Settlement {
  /**
   * Тип операции. Фиксированное значение: payout — выплата продавцу.
   */
  @IsString()
  type: string;

  /**
   * Сумма вознаграждения  продавца.
   */
  amount: Amount;
}
