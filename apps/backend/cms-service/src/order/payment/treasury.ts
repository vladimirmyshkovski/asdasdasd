/**
 * Account credited for platform-priced orders (joins, emojis). Payment
 * operations with `from === to` cancel themselves out in
 * `getBalanceByAccount` (`income - outcome`), so a missing treasury must fail
 * instead of silently making orders free.
 */
export function resolveTreasuryAccountId(
  env: NodeJS.ProcessEnv = process.env,
): string {
  const id = env.PLATFORM_TREASURY_ACCOUNT_ID?.trim();
  if (!id) {
    throw new Error(
      'PLATFORM_TREASURY_ACCOUNT_ID is not set; refusing to create a self-loop payment operation',
    );
  }
  return id;
}
