export function scheduleDelayMs(
  target: Date | string | number,
  now: number = Date.now(),
): number {
  return Math.max(0, new Date(target).getTime() - now);
}

export function publicationJobId(
  kind: 'publish' | 'unpublish',
  organizationId: string,
  id: string,
): string {
  return `${kind}:${organizationId}:${id}`;
}
