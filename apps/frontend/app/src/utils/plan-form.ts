import { dateOrderError, isoDateError } from './form.ts';

export type PlanFormErrors = Record<string, string>;

export type PlanFormValues = {
  name: string;
  channelId: string;
  startDate: string;
  endDate: string;
};

/** Field errors for create/update; an empty object means the form is valid. */
export function validatePlan(values: PlanFormValues): PlanFormErrors {
  const errors: PlanFormErrors = {};

  if (!values.name.trim()) {
    errors.name = 'Enter the plan name.';
  }
  if (!values.channelId) {
    errors.channelId = 'Pick a Telegram channel.';
  }

  const start = isoDateError(values.startDate, 'start date');
  const end = isoDateError(values.endDate, 'end date');
  if (start) {
    errors.startDate = start;
  }
  if (end) {
    errors.endDate = end;
  }
  if (!start && !end) {
    const order = dateOrderError(values.startDate, values.endDate);
    if (order) {
      errors.endDate = order;
    }
  }

  return errors;
}
