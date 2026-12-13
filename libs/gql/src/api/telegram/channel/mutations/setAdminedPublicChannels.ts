import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationSetAdminedPublicChannelsArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const SET_ADMINED_PUBLIC_CHANNELS = gql(`
  mutation setAdminedPublicChannels($setAdminedPublicChannelsData: SetAdminedPublicChannelsInput!) {
    setAdminedPublicChannels(setAdminedPublicChannelsData: $setAdminedPublicChannelsData) {
      channels {
        id,
        username
      }
    }
  }
`);

/**
 * Stores channels the app's bot already admins. Unlike
 * `createTelegramChannels`, nothing is created on Telegram: `accessHash` and
 * `channelId` come from `getAdminedPublicChannelsById`.
 */
export const setAdminedPublicChannels = async (
  variables: MutationSetAdminedPublicChannelsArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: SET_ADMINED_PUBLIC_CHANNELS,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.setAdminedPublicChannels;
    }
  } catch (error) {
    console.error("Error in setAdminedPublicChannels", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
