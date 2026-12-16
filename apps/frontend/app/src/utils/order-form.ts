import { dateOrderError, isoDateError } from './form.ts';

export type OrderFormErrors = Record<string, string>;

export type OrderFormValues = {
  publicationId: string;
  emoji: string;
  count: string;
  paymentAmountValue: string;
  paymentCurrencyId: string;
  startDate: string;
  endDate: string;
};

function positiveIntError(value: string, label: string): string | undefined {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) {
    return `Enter a positive whole number for the ${label}.`;
  }
  return undefined;
}

/** Field errors for the emoji order form; an empty object means it is valid. */
export function validateOrder(values: OrderFormValues): OrderFormErrors {
  const errors: OrderFormErrors = {};

  if (!values.publicationId) {
    errors.publicationId = 'Open the form from a publication.';
  }
  if (!values.emoji.trim()) {
    errors.emoji = 'Enter the emoji to send.';
  }
  if (!values.paymentCurrencyId) {
    errors.paymentCurrencyId = 'Pick a currency.';
  }

  const count = positiveIntError(values.count, 'count');
  if (count) {
    errors.count = count;
  }
  const amount = positiveIntError(
    values.paymentAmountValue,
    'payment amount',
  );
  if (amount) {
    errors.paymentAmountValue = amount;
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

export type OrderUpdateValues = {
  startDate: string;
  endDate: string;
};

export type ExecutionUpdateValues = {
  actorId: string;
  startDate: string;
  endDate: string;
};

function scheduleErrors(
  errors: OrderFormErrors,
  values: OrderUpdateValues,
): void {
  const start = isoDateError(values.startDate, 'start date');
  const end = isoDateError(values.endDate, 'end date');
  if (start) {
    errors.startDate = start;
  }
  if (end) {
    errors.endDate = end;
  }
  if (
    !start &&
    !end &&
    values.startDate &&
    values.endDate &&
    Date.parse(values.endDate) <= Date.parse(values.startDate)
  ) {
    errors.endDate = 'The end date must be after the start date.';
  }
}

/** Update order form: empty dates keep the stored values. */
export function validateOrderUpdate(values: OrderUpdateValues): OrderFormErrors {
  const errors: OrderFormErrors = {};
  scheduleErrors(errors, values);
  return errors;
}

/** Update execution form: the actor select is required, empty dates keep values. */
export function validateExecutionUpdate(
  values: ExecutionUpdateValues,
): OrderFormErrors {
  const errors: OrderFormErrors = {};
  if (!values.actorId.trim()) {
    errors.actorId = 'Pick a Telegram app.';
  }
  scheduleErrors(errors, values);
  return errors;
}
