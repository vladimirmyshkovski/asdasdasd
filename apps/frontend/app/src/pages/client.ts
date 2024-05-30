import { ApolloClient, ApolloProvider, InMemoryCache } from '@apollo/client';

export const client = new ApolloClient({
  uri: 'YOUR_ROUTER_URI',
  cache: new InMemoryCache(),
  name: 'backend',
  version: '0.0.1'
});
