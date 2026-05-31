import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";

const GET_TELEGRAM_APPS_BY_ACCOUNT = gql(`
  query getTelegramAppsByAccount {
    getTelegramAppsByAccount {
      id,
      apiId,
      apiHash,
      phone,
      active
    }
  }
`);

export const getTelegramAppsByAccount = async (options: {
  token: string;
  fetchPolicy?: FetchPolicy;
}) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_TELEGRAM_APPS_BY_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    if (error) {
      console.error("Error in getTelegramAppsByAccount", error);
      throw new GraphQLError(error.message);
    }
    if (!loading && data) {
      return data.getTelegramAppsByAccount;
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
