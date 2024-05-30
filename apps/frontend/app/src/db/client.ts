import { createClient } from "edgedb";

export const client = createClient();
export async function getClient(){
    return client
}