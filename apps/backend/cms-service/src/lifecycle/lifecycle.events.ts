export type LifecycleAction = 'created' | 'updated' | 'deleted';

export interface LifecycleEvent {
  id: string;
  action: LifecycleAction;
  occurredAt: string;
}

export function buildLifecycleEvent(
  id: string,
  action: LifecycleAction,
): LifecycleEvent {
  return {
    id,
    action,
    occurredAt: new Date().toISOString(),
  };
}
