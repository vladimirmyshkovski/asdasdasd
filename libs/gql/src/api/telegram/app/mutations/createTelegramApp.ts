import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreateTelegramAppArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_TELEGRAM_APP = gql(`
  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {
    createTelegramApp(createTelegramAppData: $createTelegramAppData) {
      id,
    }
  }
`);

export const createTelegramApp = async (
  variables: MutationCreateTelegramAppArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_TELEGRAM_APP,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createTelegramApp;
    }
  } catch (error) {
    console.error("Error in createTelegramApp", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
