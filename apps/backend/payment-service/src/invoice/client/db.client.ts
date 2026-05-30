import type { Client } from 'gel';
import { createClient } from '../../../edgeql';

export const gelClient = createClient() as Client;
