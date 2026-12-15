import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationUpdateTelegramBotArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const UPDATE_TELEGRAM_BOT = gql(`
  mutation updateTelegramBot($updateTelegramBotData: UpdateTelegramBotInput!) {
    updateTelegramBot(updateTelegramBotData: $updateTelegramBotData) {
      id,
      name,
      organizationId
    }
  }
`);

export const updateTelegramBot = async (
  variables: MutationUpdateTelegramBotArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: UPDATE_TELEGRAM_BOT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.updateTelegramBot;
    }
  } catch (error) {
    console.error("Error in updateTelegramBot", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
