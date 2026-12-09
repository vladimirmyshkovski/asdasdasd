const INT32_MAX = 2_147_483_647;

/**
 * Orders are priced in integer minor units: `GetPaymentAmountById.value` and
 * `GetBalanceByAccount.balance` are proto `int32`. Reject a negative price,
 * a non-positive count and a product that no longer fits the same wire type
 * instead of silently charging a rounded float.
 */
export function calculateOrderAmount(value: number, count: number): number {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`Invalid order price: ${value}`);
  }
  if (!Number.isInteger(count) || count < 1) {
    throw new Error(`Invalid order count: ${count}`);
  }
  const amount = value * count;
  if (!Number.isSafeInteger(amount) || amount > INT32_MAX) {
    throw new Error(`Order amount overflows int32: ${amount}`);
  }
  return amount;
}
