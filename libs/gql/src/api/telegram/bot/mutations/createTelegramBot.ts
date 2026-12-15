import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import type { MutationCreateTelegramBotArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_TELEGRAM_BOT = gql(`
  mutation createTelegramBot($createTelegramBotData: CreateTelegramBotInput!) {
    createTelegramBot(createTelegramBotData: $createTelegramBotData) {
      id,
      name,
      organizationId
    }
  }
`);

export const createTelegramBot = async (
  variables: MutationCreateTelegramBotArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_TELEGRAM_BOT,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createTelegramBot;
    }
  } catch (error) {
    console.error("Error in createTelegramBot", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
