import { IsNumber } from "class-validator";

export class MarkQuantity {
  /**
   * Числитель — количество продаваемых товаров из одной потребительской
   * упаковки (тег в 54 ФЗ — 1293). Не может превышать `denominator`.
   * */
  @IsNumber()
  numerator: number;

  /**
   * Знаменатель — общее количество товаров в потребительской
   * упаковке (тег в 54 ФЗ — 1294).
   */
  @IsNumber()
  denominator: number;
}
