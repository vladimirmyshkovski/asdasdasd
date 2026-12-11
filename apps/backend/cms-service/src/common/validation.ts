import { CmsServiceError } from '@kvads/common-module';

/**
 * ESDL `PublicationStatus` values (case-sensitive). The proto enum uses
 * upper-case names and is not the wire format for `status` — the gateway and
 * GQL send the ESDL name.
 */
export const PUBLICATION_STATUSES = [
  'Archived',
  'Created',
  'Planned',
  'Published',
] as const;

export type PublicationStatusValue = (typeof PUBLICATION_STATUSES)[number];

/**
 * Validate a publication status coming from a gRPC/GQL caller.
 *
 * The proto DTO types `status` as `string`; without this check the value is
 * cast straight to the EdgeDB enum, so a typo only fails at the DB.
 */
export function parsePublicationStatus(
  value: string | null | undefined,
  fallback?: PublicationStatusValue,
): PublicationStatusValue | undefined {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  if (!(PUBLICATION_STATUSES as readonly string[]).includes(value)) {
    throw new CmsServiceError({
      code: 'INVALID_STATUS',
      message: `Invalid publication status "${value}". Expected one of: ${PUBLICATION_STATUSES.join(', ')}`,
    });
  }
  return value as PublicationStatusValue;
}

/** Update requires a status (the EdgeQL cast is not optional). */
export function requirePublicationStatus(
  value: string | null | undefined,
): PublicationStatusValue {
  const status = parsePublicationStatus(value);
  if (status === undefined) {
    throw new CmsServiceError({
      code: 'INVALID_STATUS',
      message: 'Publication status is required',
    });
  }
  return status;
}

/**
 * Parse an ISO 8601 date before it reaches EdgeQL `to_datetime(...)`.
 * Empty optional values pass through as `undefined`.
 *
 * EdgeDB `to_datetime` rejects a date-only value (`2026-07-05`), which
 * `new Date` happily parses, so require a full datetime with seconds.
 */
export function parseIsoDate(
  value: string | null | undefined,
  field: 'start' | 'end',
): Date | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const date = new Date(value);
  if (
    Number.isNaN(date.getTime()) ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?$/.test(
      value,
    )
  ) {
    throw new CmsServiceError({
      code: field === 'start' ? 'INVALID_START_DATE' : 'INVALID_END_DATE',
      message: `Invalid ${field} date "${value}": expected an ISO 8601 datetime`,
    });
  }
  return date;
}

/** `start <= end` when both are present; the DB must never see an inverted range. */
export function assertDateRange(
  startDate: string | null | undefined,
  endDate: string | null | undefined,
): void {
  const start = parseIsoDate(startDate, 'start');
  const end = parseIsoDate(endDate, 'end');
  if (start && end && start.getTime() > end.getTime()) {
    throw new CmsServiceError({
      code: 'INVALID_START_DATE',
      message: `Start date ${startDate} is after end date ${endDate}`,
    });
  }
}
