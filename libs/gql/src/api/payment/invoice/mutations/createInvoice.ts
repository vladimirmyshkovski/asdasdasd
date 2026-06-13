import { GraphQLError } from "graphql";
import { gql } from "../../../../__generated__";
import { MutationCreatePaymentEvmInvoiceArgs } from "../../../../__generated__/graphql";
import { client } from "../../../client";

const CREATE_PAYMENT_EVM_INVOICE = gql(`
  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {
    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {
      id,
    }
  }
`);

export const createPaymentEvmInvoice = async (
  variables: MutationCreatePaymentEvmInvoiceArgs,
  options: { token: string },
) => {
  const { token } = options;
  try {
    const { data } = await client.mutate({
      mutation: CREATE_PAYMENT_EVM_INVOICE,
      variables,
      context: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    });
    if (data) {
      return data.createPaymentEvmInvoice;
    }
  } catch (error) {
    console.error("Error in createInvoice", error);
    let message = "error";
    if (error instanceof Error) {
      message = error.message || (error.stack as string);
    }
    throw new GraphQLError(message);
  }
};
