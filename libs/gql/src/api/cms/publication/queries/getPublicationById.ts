import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetPublicationByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATION_BY_ID = gql(`
  query getPublicationById($id: ID!) {
    getPublicationById(id: $id) {
      id,
      content {
        id,
        versionId,
        raw
      },
      postId,
      plan {
        id,
        name,
        startDate,
        endDate
      },
      channel {
        id,
        username
      },
      status,
      startDate,
      endDate
      orders {
        id,
        count,
        completed,
        totalExecutionsCount,
        archivedExecutionsCount,
        createdExecutionsCount,
        processedExecutionsCount,
        completedExecutionsCount,
        canceledExecutionsCount,
        status
      }
    }
  }
`);

export const getPublicationById = async (
  variables: QueryGetPublicationByIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PUBLICATION_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getPublicationById", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      console.log("getPublicationById", data.getPublicationById);
      return data.getPublicationById;
    }
  } catch (error) {
    console.error("Error in getPublicationById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
