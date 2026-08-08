import type { z } from 'zod';

type BillingConfigSchema = ReturnType<typeof import('./config').default>;

/**
 * Inferred from `billingConfigSchema` in `./config.ts`.
 * Single source of truth — never duplicate field types here.
 */
export type BillingConfig = BillingConfigSchema;
