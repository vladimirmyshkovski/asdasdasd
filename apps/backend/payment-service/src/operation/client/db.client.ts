import { createClient, type Client } from 'edgedb';

export const edgedbClient = createClient() as Client;
