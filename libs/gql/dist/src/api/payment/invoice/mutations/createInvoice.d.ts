import { MutationCreatePaymentEvmInvoiceArgs } from '../../../../__generated__/graphql';
export declare const createPaymentEvmInvoice: (variables: MutationCreatePaymentEvmInvoiceArgs, options: {
    token: string;
}) => Promise<{
    __typename?: "PaymentEvmInvoiceModel" | undefined;
    id: string;
} | undefined>;
