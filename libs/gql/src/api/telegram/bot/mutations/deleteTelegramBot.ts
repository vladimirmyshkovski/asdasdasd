import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationDeleteTelegramBotArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const DELETE_TELEGRAM_BOT = gql(`
  mutation deleteTelegramBot($id: ID!, $organizationId: ID!) {
    deleteTelegramBot(id: $id, organizationId: $organizationId)
  }
`);

export const deleteTelegramBot = async (
  variables: MutationDeleteTelegramBotArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: DELETE_TELEGRAM_BOT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.deleteTelegramBot;
    }
  } catch (error) {
    console.error("Error in deleteTelegramBot", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
