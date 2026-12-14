const NAME_MAX = 64;

export type ApiKeyFormValues = { name: string };
export type ApiKeyFormErrors = { name?: string; form?: string };

export function validateApiKey(values: ApiKeyFormValues): ApiKeyFormErrors {
  const errors: ApiKeyFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = 'Enter a name so the key is recognizable later.';
  } else if (name.length > NAME_MAX) {
    errors.name = `Use ${NAME_MAX} characters or fewer.`;
  }

  return errors;
}
