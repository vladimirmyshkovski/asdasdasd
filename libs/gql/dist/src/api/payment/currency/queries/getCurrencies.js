"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPaymentCurrencies = void 0;
const graphql_1 = require("graphql");
const __generated__1 = require("../../../../__generated__");
const client_1 = require("../../../client");
const GET_PAYMENT_CURRENCIES = (0, __generated__1.gql)(`
  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {
    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {
      id,
      name,
      symbol
    }
  }
`);
const getPaymentCurrencies = async (variables, options) => {
    const { token, fetchPolicy } = options;
    try {
        const { loading, error, data } = await client_1.client.query({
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
    }
    catch (error) {
        console.error("Error in getPaymentCurrencies", error);
        let message = "error";
        if (error instanceof Error) {
            message = error.message || error.stack;
        }
        throw new graphql_1.GraphQLError(message);
    }
};
exports.getPaymentCurrencies = getPaymentCurrencies;
//# sourceMappingURL=getCurrencies.js.map