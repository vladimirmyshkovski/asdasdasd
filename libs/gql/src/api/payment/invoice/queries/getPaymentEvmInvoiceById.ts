import { FetchPolicy } from "@apollo/client/core";
import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { client } from "../../../client";

const GET_PAYMENT_EVM_INVOICE_BY_ID = gql(`
  query getPaymentEvmInvoiceById($id: ID!) {
    getPaymentEvmInvoiceById(id: $id) {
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

export const getPaymentEvmInvoiceById = async (
  variables: { id: string },
  options: {
    token: string;
    fetchPolicy: FetchPolicy;
  },
) => {
  const { token, fetchPolicy } = options;
  try {
    const { loading, error, data } = await client.query({
      query: GET_PAYMENT_EVM_INVOICE_BY_ID,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
      fetchPolicy,
    });
    return data.getPaymentEvmInvoiceById;
  } catch (error) {
    console.error("Error in getPaymentEvmInvoiceById", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
