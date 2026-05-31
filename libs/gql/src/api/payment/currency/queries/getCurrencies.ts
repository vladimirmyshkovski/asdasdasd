import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";
import { FetchPolicy } from "@apollo/client/core";
import { QueryGetPaymentCurrenciesArgs } from "../../../../__generated__/graphql";

const GET_PAYMENT_CURRENCIES = gql(`
  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {
    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {
      id,
      name,
      symbol
    }
  }
`);

export const getPaymentCurrencies = async (
  variables: QueryGetPaymentCurrenciesArgs,
  options: {
    token: string;
    fetchPolicy: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PAYMENT_CURRENCIES,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.getPaymentCurrencies;
  } catch (error) {
    console.error("Error in getPaymentCurrencies", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};

// await getPaymentCurrencies({ getPaymentCurrencies: { bucketName: '', objectName: '' } }, { token: '' });
