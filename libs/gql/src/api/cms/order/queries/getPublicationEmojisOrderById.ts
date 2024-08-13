import { GraphQLError } from 'graphql';
import { gql } from '../../../../__generated__';
import { client } from '../../../client';

const GET_PUBLICATION_EMOJIS_ORDER_BY_ID = gql(`
  query getPublicationEmojisOrderById($id: ID!) {
      getPublicationEmojisOrderById(id: $id) {
        id,
        publication { 
          id 
        },
        count
      }
    }
`);

export const getPublicationEmojisOrderById = async (
  variables: { id: string },
  options: { token: string }
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: GET_PUBLICATION_EMOJIS_ORDER_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    });
    if (data) {
      return data.getPublicationEmojisOrderById;
    }
  } catch (error) {
    console.error('Error in getPublicationEmojisOrderById', error);
    let message = 'error';
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
