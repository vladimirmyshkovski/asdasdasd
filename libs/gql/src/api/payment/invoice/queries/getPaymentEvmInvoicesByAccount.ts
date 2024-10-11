import { FetchPolicy } from "@apollo/client/core";
import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const GET_PAYMENT_EVM_INVOICES_BY_ACCOUNT = gql(`
  query getPaymentEvmInvoicesByAccount {
    getPaymentEvmInvoicesByAccount {
      id,
      account,
      chainId,
      createdDate,
      updatedDate,
      startDate,
      endDate,
      amount {
        id,
        value,
        currency {
          id,
          name,
          symbol
        }
      }
    }
  }
`);

export const getPaymentEvmInvoicesByAccount = async (options: {
  token: string;
  fetchPolicy: FetchPolicy;
}) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PAYMENT_EVM_INVOICES_BY_ACCOUNT,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.getPaymentEvmInvoicesByAccount;
  } catch (error) {
    console.error("Error in getPaymentEvmInvoicesByAccount", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
