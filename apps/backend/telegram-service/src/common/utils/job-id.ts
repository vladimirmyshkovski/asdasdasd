/**
 * Deterministic Bull job id for the telegram:auth queue. A duplicate
 * enqueue for the same app (sendCode) or the same app+code (verifyCode)
 * is ignored while the original job is queued/active. Completed jobs are
 * removed so a later legitimate retry can run.
 */
export function authJobId(
  kind: 'sendCode' | 'verifyCode',
  appId: string,
  code?: string,
): string {
  if (kind === 'verifyCode' && code) {
    return `${kind}:${appId}:${code}`;
  }
  return `${kind}:${appId}`;
}
