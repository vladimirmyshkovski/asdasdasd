/**
 * Backend date fields accept an empty string or an ISO 8601 datetime
 * (`cms-service` `parseIsoDate`). A date-only value like `2026-01-31` is
 * rejected by the API, so the form checks the same shape before posting.
 */
const ISO_DATETIME =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/;

export function isoDateError(
  value: string,
  label: string,
): string | undefined {
  if (!value) {
    return undefined;
  }
  if (!ISO_DATETIME.test(value) || Number.isNaN(Date.parse(value))) {
    return `Enter an ISO 8601 date for the ${label}, for example 2026-01-31T10:00:00.000Z.`;
  }
  return undefined;
}

export function dateOrderError(
  startDate: string,
  endDate: string,
): string | undefined {
  if (
    startDate &&
    endDate &&
    Date.parse(endDate) < Date.parse(startDate)
  ) {
    return 'The end date cannot be before the start date.';
  }
  return undefined;
}
