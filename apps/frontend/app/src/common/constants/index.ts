// The API lives on the same origin behind nginx in production; the server-side
// fetch needs an absolute URL, so fall back to the local gateway in dev.
const graphqlUrl = process.env.GRAPHQL_API_URL ?? 'http://localhost:4000/graphql';

export const BASE_API_URL = graphqlUrl.replace(/\/graphql$/, '');
