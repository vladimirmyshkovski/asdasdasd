import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TELEGRAM_CHANNELS_BY_ACCOUNT = gql(`
  query getTelegramChannelsByAccount {
    getTelegramChannelsByAccount {
      id,
      accessHash,
      organizationId,
      app {
        id,
        phone 
      },
      channelId,
      selected,
      username
    }
  }
`);

export const getTelegramChannelsByAccount = async (options: {
  token: string;
  fetchPolicy?: FetchPolicy;
}) => {
  const { token, fetchPolicy } = options;
  try {
    const { data } = await client.query({
      query: GET_TELEGRAM_CHANNELS_BY_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (data) {
      return data.getTelegramChannelsByAccount;
    }
  } catch (error) {
    console.error("Error in getTelegramAppsByAccount", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
