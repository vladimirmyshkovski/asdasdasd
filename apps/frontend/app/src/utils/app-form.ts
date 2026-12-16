export type AppUpdateValues = {
  phone: string;
  apiId: string;
  apiHash: string;
  password: string;
};

export type AppUpdateErrors = Record<string, string>;

/**
 * Every field is optional on update: empty means "keep the stored value".
 * At least one field must be filled so Save is never a silent no-op.
 */
export function validateAppUpdate(values: AppUpdateValues): AppUpdateErrors {
  const errors: AppUpdateErrors = {};

  const filled = [values.phone, values.apiId, values.apiHash, values.password].some(
    (value) => value.trim().length > 0,
  );
  if (!filled) {
    errors.form = 'Change at least one field.';
  }

  return errors;
}
