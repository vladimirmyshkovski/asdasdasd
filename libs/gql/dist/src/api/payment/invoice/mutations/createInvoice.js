"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPaymentEvmInvoice = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const CREATE_PAYMENT_EVM_INVOICE = (0, __generated__1.gql)(`
  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {
    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {
      id,
    }
  }
`);
const createPaymentEvmInvoice = async (variables, options) => {
    const { token } = options;
    try {
        const { data } = await client_1.client.mutate({
            mutation: CREATE_PAYMENT_EVM_INVOICE,
            variables,
            context: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        });
        if (data) {
            return data.createPaymentEvmInvoice;
        }
    }
    catch (error) {
        console.error('Error in createInvoice', error);
        let message = 'error';
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.createPaymentEvmInvoice = createPaymentEvmInvoice;
//# sourceMappingURL=createInvoice.js.map