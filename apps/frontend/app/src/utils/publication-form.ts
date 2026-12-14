export type PublicationFormErrors = Record<string, string>;

export type PublicationFormValues = {
  text: string;
  startDate: string;
  endDate: string;
};

/**
 * Reads the editor text back from `Content.raw`. The forms write
 * `{ message, files }`; old rows may be a bare array, so both are accepted.
 * Malformed JSON renders as empty text instead of leaking the blob.
 */
export function publicationText(raw: string | null | undefined): string {
  if (!raw) {
    return '';
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    const item = Array.isArray(parsed) ? parsed[0] : parsed;
    if (item && typeof item === 'object') {
      const { message, text } = item as { message?: unknown; text?: unknown };
      return String(message ?? text ?? '');
    }
  } catch {
    // Not JSON: nothing sensible to show.
  }
  return '';
}

/** Quill/HTML input is stored sanitized; empty markup must not count as text. */
function hasText(value: string): boolean {
  return value.replace(/<[^>]*>/g, '').trim().length > 0;
}

/**
 * Field errors for create/update; an empty object means the form is valid.
 * Dates stay free-form text (the API accepts a DateTime string), so they are
 * checked with Date.parse instead of a date input.
 */
export function validatePublication(
  values: PublicationFormValues,
): PublicationFormErrors {
  const errors: PublicationFormErrors = {};

  if (!hasText(values.text)) {
    errors.text = 'Enter the publication text.';
  }

  const start = Date.parse(values.startDate);
  const end = Date.parse(values.endDate);
  if (Number.isNaN(start)) {
    errors.startDate = 'Enter a date, for example 2026-01-31.';
  }
  if (Number.isNaN(end)) {
    errors.endDate = 'Enter a date, for example 2026-01-31.';
  }
  if (!errors.startDate && !errors.endDate && end < start) {
    errors.endDate = 'The end date cannot be before the start date.';
  }

  return errors;
}
