import { IsString, IsUrl } from "class-validator";

export class Confirmation {
  /**
   * Значение — embedded.
   * Код сценария подтверждения.
   */
  @IsString()
  type: "redirect" | "embedded" | string;

  @IsUrl()
  return_url?: string;

  /**
   * Токен для инициализации платежного виджета ЮKassa .
   */
  @IsString()
  confirmation_token: string;
}
