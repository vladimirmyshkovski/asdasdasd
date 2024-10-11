import { FetchPolicy } from "@apollo/client/core";
import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const GET_BALANCE_BY_ACCOUNT = gql(`
  query getBalanceByAccount {
    getBalanceByAccount {
      balance
    }
  }
`);

export const getBalanceByAccount = async (options: {
  token: string;
  fetchPolicy: FetchPolicy;
}) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_BALANCE_BY_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.getBalanceByAccount;
  } catch (error) {
    console.error("Error in getBalanceByAccount", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
