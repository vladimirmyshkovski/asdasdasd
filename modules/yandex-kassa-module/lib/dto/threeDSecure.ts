import { IsBoolean } from "class-validator";

export class ThreeDSecure {
  /**
   * Отображение пользователю формы для прохождения аутентификации по 3‑D Secure.
   * Возможные значения:
   * true — ЮKassa отобразила пользователю форму,
   * чтобы он мог пройти аутентификацию по 3‑D Secure;
   * false — платеж проходил без аутентификации по 3‑D Secure.
   */
  @IsBoolean()
  applied: boolean;
}
