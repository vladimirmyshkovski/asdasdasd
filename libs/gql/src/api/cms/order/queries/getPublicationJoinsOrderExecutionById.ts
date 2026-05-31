import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_JOINS_ORDER_EXECUTION_BY_ID = gql(`
  query getPublicationJoinsOrderExecutionById($id: ID!) {
      getPublicationJoinsOrderExecutionById(id: $id) {
        id,
        telegramAppId, 
        order { 
          id 
        }
      }
    }
`);

export const getPublicationJoinsOrderExecutionById = async (
  variables: { id: string },
  options: {
    token: string;
    fetchPolicy?: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data, loading, error } = await client.query({
      query: GET_PUBLICATION_JOINS_ORDER_EXECUTION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationJoinsOrderExecutionById;
    }
  } catch (error) {
    console.error("Error in getPublicationJoinsOrderExecutionById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
