/**
 * Single source of truth for lifecycle event names.
 *
 * Taxonomy: `<entity>.<action>` in kebab-case, lowercase. Stable across
 * refactors — listeners subscribe by these exact strings. Designed to
 * survive migration from in-process EventEmitter2 to a cross-service
 * bus (F8.5 v2) without renaming.
 */
export const LIFECYCLE_EVENTS = {
  PUBLICATION_CREATED: 'publication.created',
  PUBLICATION_UPDATED: 'publication.updated',
  PUBLICATION_DELETED: 'publication.deleted',
  PLAN_CREATED: 'plan.created',
  PLAN_UPDATED: 'plan.updated',
  PLAN_DELETED: 'plan.deleted',
  CONTENT_CREATED: 'content.created',
  CONTENT_UPDATED: 'content.updated',
  CONTENT_DELETED: 'content.deleted',
  ORDER_CREATED: 'order.created',
} as const;

export type LifecycleEventName =
  (typeof LIFECYCLE_EVENTS)[keyof typeof LIFECYCLE_EVENTS];
