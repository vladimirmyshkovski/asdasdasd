import type { Client } from 'gel';
import { createClient } from 'gel';

/**
 * Single Gel client for billing-service. Connection options come from the
 * standard Gel env vars (`GEL_DSN` / `GEL_DATABASE` / `GEL_HOST`, ...).
 *
 * Every domain module must register it with `GelModule.register(gelClient)`;
 * the bare `GelModule` class has no providers.
 */
export const gelClient = createClient() as Client;
