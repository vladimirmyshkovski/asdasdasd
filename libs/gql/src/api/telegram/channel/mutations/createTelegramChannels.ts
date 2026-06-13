import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateTelegramChannelsArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_TELEGRAM_CHANNELS = gql(`
  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {
    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {
      channels {
        id,
        username
      }
    }
  }
`);

export const createTelegramChannels = async (
  variables: MutationCreateTelegramChannelsArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_TELEGRAM_CHANNELS,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createTelegramChannels;
    }
  } catch (error) {
    console.error("Error in createTelegramChannels", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
