import type { Client } from 'gel';
import { createClient } from '../../../edgeql';

export const edgedbClient = createClient() as Client;
