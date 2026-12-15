export type BotFormValues = { name: string; token: string };
export type BotFormErrors = Record<string, string>;

/** Field errors for create/update; the token is required only on create. */
export function validateBot(
  values: BotFormValues,
  options: { tokenRequired?: boolean } = {},
): BotFormErrors {
  const errors: BotFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Enter the bot name.';
  }

  const token = values.token.trim();
  if (options.tokenRequired && !token) {
    errors.token = 'Enter the bot token from BotFather.';
  } else if (token && /\s/.test(token)) {
    errors.token = 'A bot token contains no spaces.';
  }

  return errors;
}
