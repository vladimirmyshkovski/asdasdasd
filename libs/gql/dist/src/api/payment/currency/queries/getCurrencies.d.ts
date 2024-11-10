import { FetchPolicy } from "@apollo/client/core";
import { QueryGetPaymentCurrenciesArgs } from "../../../../__generated__/graphql";
export declare const getPaymentCurrencies: (variables: QueryGetPaymentCurrenciesArgs, options: {
    token: string;
    fetchPolicy: FetchPolicy;
}) => Promise<{
    __typename?: "PaymentCurrencyModel" | undefined;
    id: string;
    name: string;
    symbol: string;
}[]>;
