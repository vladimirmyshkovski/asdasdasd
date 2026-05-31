import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_VIEWS_ORDER_BY_ID = gql(`
  query getPublicationViewsOrderById($id: ID!) {
      getPublicationViewsOrderById(id: $id) {
        id,
        publication { 
          id 
        },
        count
      }
    }
`);

export const getPublicationViewsOrderById = async (
  variables: { id: string },
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data, loading, error } = await client.query({
      query: GET_PUBLICATION_VIEWS_ORDER_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationViewsOrderById;
    }
  } catch (error) {
    console.error("Error in getPublicationViewsOrderById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
