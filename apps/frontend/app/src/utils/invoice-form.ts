export type InvoiceFormValues = { value: string; currencyId: string };
export type InvoiceFormErrors = {
  value?: string;
  currencyId?: string;
  form?: string;
};

/**
 * `PaymentAmountModel.value` is an `int32` in the payment schema, so only a
 * positive whole number reaches the API; the form rejects anything else
 * before the gateway turns it into `0`.
 */
export function validateInvoice(values: InvoiceFormValues): InvoiceFormErrors {
  const errors: InvoiceFormErrors = {};

  const value = values.value.trim();
  if (!value) {
    errors.value = 'Enter an amount.';
  } else if (!/^\d+$/.test(value) || Number(value) <= 0) {
    errors.value = 'Enter a whole number greater than zero.';
  }

  if (!values.currencyId) {
    errors.currencyId = 'Choose a currency.';
  }

  return errors;
}
