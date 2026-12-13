import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_ORDER_BY_ID = gql(`
  query getPublicationOrderById($id: ID!) {
      getPublicationOrderById(id: $id) {
        id,
        kind,
        status,
        count,
        amountId,
        startAt,
        endAt,
        createdAt,
        publication {
          id
        },
        executions {
          id,
          status,
          actor {
            platform,
            actorId
          }
        }
      }
    }
`);

export const getPublicationOrderById = async (
  variables: { id: string },
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_PUBLICATION_ORDER_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationOrderById;
    }
  } catch (error) {
    console.error("Error in getPublicationOrderById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
