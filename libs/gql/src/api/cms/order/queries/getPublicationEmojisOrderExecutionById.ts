import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_EMOJIS_ORDER_EXECUTION_BY_ID = gql(`
  query getPublicationEmojisOrderExecutionById($id: ID!) {
      getPublicationEmojisOrderExecutionById(id: $id) {
        id,
        status,
        startDate,
        endDate,
        actor {
          platform,
          actorId
        },
        order {
          id
        }
      }
    }
`);

export const getPublicationEmojisOrderExecutionById = async (
  variables: { id: string },
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_PUBLICATION_EMOJIS_ORDER_EXECUTION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationEmojisOrderExecutionById;
    }
  } catch (error) {
    console.error("Error in getPublicationEmojisOrderExecutionById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
