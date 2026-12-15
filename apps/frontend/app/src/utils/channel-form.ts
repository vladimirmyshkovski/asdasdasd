export type ChannelFormErrors = Record<string, string>;

export type ChannelFormValues = {
  appId: string;
  username: string;
  title: string;
  about: string;
  autoImportEnabled?: boolean;
};

/** Telegram public links: 5–32 chars, a letter first, then letters/digits/`_`. */
const USERNAME = /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/;

export function normalizeUsername(value: string): string {
  return value.trim().replace(/^@/, '');
}

function usernameError(value: string): string | undefined {
  const username = normalizeUsername(value);
  if (!username) return 'Enter the public username.';
  if (!USERNAME.test(username)) {
    return '5–32 characters, starting with a letter; only letters, digits and underscore.';
  }
  return undefined;
}

/**
 * Field errors for the create form; an empty object means the input is valid.
 * The limits mirror what Telegram accepts for a broadcast channel.
 */
export function validateCreate(values: ChannelFormValues): ChannelFormErrors {
  const errors: ChannelFormErrors = {};
  if (!values.appId) errors.appId = 'Pick a Telegram application.';

  const username = usernameError(values.username);
  if (username) errors.username = username;

  const title = values.title.trim();
  if (!title) errors.title = 'Enter a title.';
  else if (title.length > 128) errors.title = 'At most 128 characters.';

  if (values.about.length > 255) errors.about = 'At most 255 characters.';
  return errors;
}

/**
 * The app and the Telegram identity are fixed on update; the link and the
 * auto-import flag are the editable parts.
 */
export function validateUpdate(values: {
  username: string;
  autoImportEnabled?: boolean;
}): ChannelFormErrors {
  const errors: ChannelFormErrors = {};
  const username = usernameError(values.username);
  if (username) errors.username = username;
  return errors;
}
