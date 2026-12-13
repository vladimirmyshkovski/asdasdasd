import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { QueryGetPublicationsByChannelIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_PUBLICATIONS_BY_CHANNEL_ID = gql(`
  query getPublicationsByChannelId($channelId: String!, $offset: Float, $limit: Float) {
    getPublicationsByChannelId(channelId: $channelId, offset: $offset, limit: $limit) {
      id,
      content {
        id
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
    }
  }
`);

export const getPublicationsByChannelId = async (
  variables: QueryGetPublicationsByChannelIdArgs,
  options: { token: string; fetchPolicy?: FetchPolicy },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_PUBLICATIONS_BY_CHANNEL_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getPublicationsByChannelId;
    }
  } catch (error) {
    console.error("Error in getPublicationsByChannelId", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
