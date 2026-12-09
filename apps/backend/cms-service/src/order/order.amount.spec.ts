import { calculateOrderAmount } from './order.amount';

describe('calculateOrderAmount', () => {
  it('multiplies integer minor units', () => {
    expect(calculateOrderAmount(150, 3)).toBe(450);
    expect(calculateOrderAmount(0, 1)).toBe(0);
  });

  it('rejects a negative or fractional price', () => {
    expect(() => calculateOrderAmount(-1, 1)).toThrow('Invalid order price');
    expect(() => calculateOrderAmount(1.5, 1)).toThrow('Invalid order price');
  });

  it('rejects a non-positive count', () => {
    expect(() => calculateOrderAmount(1, 0)).toThrow('Invalid order count');
    expect(() => calculateOrderAmount(1, -2)).toThrow('Invalid order count');
  });

  it('rejects a product that no longer fits int32', () => {
    expect(() => calculateOrderAmount(2_147_483_647, 2)).toThrow(
      'overflows int32',
    );
  });
});
