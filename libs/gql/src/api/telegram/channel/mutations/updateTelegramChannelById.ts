import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationUpdateTelegramChannelByIdArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_TELEGRAM_CHANNEL_BY_ID = gql(`
  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {
    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {
      id,
      username
    }
  }
`);

export const updateTelegramChannelById = async (
  variables: MutationUpdateTelegramChannelByIdArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_TELEGRAM_CHANNEL_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateTelegramChannelById;
    }
  } catch (error) {
    console.error("Error in updateTelegramChannelById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
