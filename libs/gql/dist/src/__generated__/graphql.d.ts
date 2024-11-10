import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends {
    [key: string]: unknown;
}> = {
    [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
    [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
    [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<T extends {
    [key: string]: unknown;
}, K extends keyof T> = {
    [_ in K]?: never;
};
export type Incremental<T> = T | {
    [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never;
};
export type Scalars = {
    ID: {
        input: string;
        output: string;
    };
    String: {
        input: string;
        output: string;
    };
    Boolean: {
        input: boolean;
        output: boolean;
    };
    Int: {
        input: number;
        output: number;
    };
    Float: {
        input: number;
        output: number;
    };
    DateTime: {
        input: any;
        output: any;
    };
};
export type AdminedPublicChannelModel = {
    __typename?: 'AdminedPublicChannelModel';
    accessHash: Scalars['String']['output'];
    channelId: Scalars['String']['output'];
    creator: Scalars['Boolean']['output'];
    date: Scalars['String']['output'];
    participantsCount: Scalars['Int']['output'];
    photo: AdminedPublicChannelPhotoModel;
    title: Scalars['String']['output'];
    username: Scalars['String']['output'];
};
export type AdminedPublicChannelPhotoModel = {
    __typename?: 'AdminedPublicChannelPhotoModel';
    buffer: Scalars['String']['output'];
    id: Scalars['ID']['output'];
};
export type BalanceModel = {
    __typename?: 'BalanceModel';
    balance: Scalars['Int']['output'];
};
export type ContentModel = {
    __typename?: 'ContentModel';
    createdAt?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['String']['output'];
    isDeleted?: Maybe<Scalars['DateTime']['output']>;
    raw: Scalars['String']['output'];
    updatedAt?: Maybe<Scalars['DateTime']['output']>;
    versionId: Scalars['String']['output'];
};
export type CreateContentInput = {
    raw: Scalars['String']['input'];
    versionId: Scalars['String']['input'];
};
export type CreatePaymentAmountInput = {
    currencyId: Scalars['String']['input'];
    value: Scalars['Int']['input'];
};
export type CreatePaymentCurrencyInput = {
    name: Scalars['String']['input'];
    symbol: Scalars['String']['input'];
    value: Scalars['Int']['input'];
};
export type CreatePaymentEvmInvoiceInput = {
    currencyId: Scalars['String']['input'];
    value: Scalars['Int']['input'];
};
export type CreatePaymentPlanInput = {
    name: Scalars['String']['input'];
    period: Scalars['String']['input'];
};
export type CreatePlanInput = {
    channelId: Scalars['String']['input'];
    endDate?: InputMaybe<Scalars['String']['input']>;
    name: Scalars['String']['input'];
    startDate?: InputMaybe<Scalars['String']['input']>;
};
export type CreatePublicationEmojisOrderExecutionInput = {
    endDate: Scalars['String']['input'];
    orderId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
    telegramAppId: Scalars['ID']['input'];
};
export type CreatePublicationEmojisOrderInput = {
    count: Scalars['Float']['input'];
    emoji: PublicationEmojiInput;
    endDate: Scalars['String']['input'];
    paymentAmountValue: Scalars['Int']['input'];
    paymentCurrencyId: Scalars['String']['input'];
    publicationId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
};
export type CreatePublicationInput = {
    channelId: Scalars['String']['input'];
    contentId: Scalars['String']['input'];
    endDate?: InputMaybe<Scalars['String']['input']>;
    planId: Scalars['String']['input'];
    startDate?: InputMaybe<Scalars['String']['input']>;
};
export type CreatePublicationJoinsOrderExecutionInput = {
    endDate: Scalars['String']['input'];
    orderId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
    telegramAppId: Scalars['ID']['input'];
};
export type CreatePublicationJoinsOrderInput = {
    count: Scalars['Float']['input'];
    endDate: Scalars['String']['input'];
    paymentAmountValue: Scalars['Int']['input'];
    paymentCurrencyId: Scalars['String']['input'];
    publicationId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
};
export type CreatePublicationViewsOrderExecutionInput = {
    endDate: Scalars['String']['input'];
    orderId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
    telegramAppId: Scalars['ID']['input'];
};
export type CreatePublicationViewsOrderInput = {
    count: Scalars['Float']['input'];
    endDate: Scalars['String']['input'];
    paymentAmountValue: Scalars['Int']['input'];
    paymentCurrencyId: Scalars['String']['input'];
    publicationId: Scalars['ID']['input'];
    startDate: Scalars['String']['input'];
};
export type CreateTelegramAppInput = {
    apiHash: Scalars['String']['input'];
    apiId: Scalars['String']['input'];
    name: Scalars['String']['input'];
    password: Scalars['String']['input'];
    phone: Scalars['String']['input'];
};
export type CreateTelegramChannelByIdInput = {
    accessHash: Scalars['String']['input'];
    appId: Scalars['String']['input'];
    channelId: Scalars['String']['input'];
    raw: Scalars['String']['input'];
    selected: Scalars['Boolean']['input'];
    username: Scalars['String']['input'];
};
export type CreateTelegramChannelByIdOutput = {
    __typename?: 'CreateTelegramChannelByIdOutput';
    id: Scalars['ID']['output'];
    username: Scalars['String']['output'];
};
export type CreateTelegramChannelsInput = {
    channels: Array<CreateTelegramChannelByIdInput>;
};
export type CreateTelegramChannelsOutput = {
    __typename?: 'CreateTelegramChannelsOutput';
    channels: Array<CreateTelegramChannelByIdOutput>;
};
export type DeactivateByIdOutput = {
    __typename?: 'DeactivateByIdOutput';
    active: Scalars['Boolean']['output'];
};
export type DeletePublicationOutput = {
    __typename?: 'DeletePublicationOutput';
    id: Scalars['ID']['output'];
};
export type DeleteTelegramAppByIdOutput = {
    __typename?: 'DeleteTelegramAppByIdOutput';
    id: Scalars['ID']['output'];
};
export type GetPaymentCurrenciesInput = {
    limit?: InputMaybe<Scalars['Int']['input']>;
    offset?: InputMaybe<Scalars['Int']['input']>;
};
export type GetTelegramAppsCountByAccountOutput = {
    __typename?: 'GetTelegramAppsCountByAccountOutput';
    count: Scalars['Int']['output'];
};
export type GetTelegramChannelsCountByAccountOutput = {
    __typename?: 'GetTelegramChannelsCountByAccountOutput';
    count: Scalars['Int']['output'];
};
export type MessagesHistoryModel = {
    __typename?: 'MessagesHistoryModel';
    id: Scalars['Int']['output'];
    reactions?: Maybe<Array<ReactionFromMessageModel>>;
    text: Scalars['String']['output'];
    type: Scalars['String']['output'];
};
export type Mutation = {
    __typename?: 'Mutation';
    createContent: ContentModel;
    createPaymentAmount: PaymentAmountModel;
    createPaymentCurrency: PaymentCurrencyModel;
    createPaymentEvmInvoice: PaymentEvmInvoiceModel;
    createPaymentPlan: PaymentPlanModel;
    createPlan: PlanModel;
    createPublication: PublicationModel;
    createPublicationEmojisOrder: PublicationActionOrderModel;
    createPublicationEmojisOrderExecution: PublicationActionOrderExecutionModel;
    createPublicationJoinsOrder: PublicationActionOrderModel;
    createPublicationJoinsOrderExecution: PublicationActionOrderExecutionModel;
    createPublicationViewsOrder: PublicationActionOrderModel;
    createPublicationViewsOrderExecution: PublicationActionOrderExecutionModel;
    createTelegramApp: TelegramAppModel;
    createTelegramChannels: CreateTelegramChannelsOutput;
    deactivateById: DeactivateByIdOutput;
    deletePlanById: PlanModel;
    deletePublicationById: DeletePublicationOutput;
    deleteTelegramAppById: DeleteTelegramAppByIdOutput;
    deleteTelegramChannelById: TelegramChannelModel;
    publishPublicationById: PublicationModel;
    sendCodeById: SendCodeByIdOutput;
    updatePlanById: PlanModel;
    updatePublicationById: PublicationModel;
    updateTelegramChannelById: TelegramChannelModel;
    verifyCodeById: VerifyCodeByIdOutput;
};
export type MutationCreateContentArgs = {
    createContentData: CreateContentInput;
};
export type MutationCreatePaymentAmountArgs = {
    createPaymentAmountData: CreatePaymentAmountInput;
};
export type MutationCreatePaymentCurrencyArgs = {
    createPaymentCurrencyData: CreatePaymentCurrencyInput;
};
export type MutationCreatePaymentEvmInvoiceArgs = {
    createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput;
};
export type MutationCreatePaymentPlanArgs = {
    createPaymentPlanData: CreatePaymentPlanInput;
};
export type MutationCreatePlanArgs = {
    createPlanData: CreatePlanInput;
};
export type MutationCreatePublicationArgs = {
    createPublicationData: CreatePublicationInput;
};
export type MutationCreatePublicationEmojisOrderArgs = {
    createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput;
};
export type MutationCreatePublicationEmojisOrderExecutionArgs = {
    createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput;
};
export type MutationCreatePublicationJoinsOrderArgs = {
    createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput;
};
export type MutationCreatePublicationJoinsOrderExecutionArgs = {
    createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput;
};
export type MutationCreatePublicationViewsOrderArgs = {
    createPublicationViewsOrderData: CreatePublicationViewsOrderInput;
};
export type MutationCreatePublicationViewsOrderExecutionArgs = {
    createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput;
};
export type MutationCreateTelegramAppArgs = {
    createTelegramAppData: CreateTelegramAppInput;
};
export type MutationCreateTelegramChannelsArgs = {
    createTelegramChannelsData: CreateTelegramChannelsInput;
};
export type MutationDeactivateByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationDeletePlanByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationDeletePublicationByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationDeleteTelegramAppByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationDeleteTelegramChannelByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationPublishPublicationByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationSendCodeByIdArgs = {
    id: Scalars['ID']['input'];
};
export type MutationUpdatePlanByIdArgs = {
    updatePlanData: UpdatePlanInput;
};
export type MutationUpdatePublicationByIdArgs = {
    updatePublicationData: UpdatePublicationInput;
};
export type MutationUpdateTelegramChannelByIdArgs = {
    updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
};
export type MutationVerifyCodeByIdArgs = {
    code: Scalars['String']['input'];
    id: Scalars['ID']['input'];
};
export type PaymentAmountModel = {
    __typename?: 'PaymentAmountModel';
    currency: PaymentCurrencyModel;
    id: Scalars['ID']['output'];
    value: Scalars['Int']['output'];
};
export type PaymentCurrencyModel = {
    __typename?: 'PaymentCurrencyModel';
    chainId: Scalars['String']['output'];
    decimalPlaces: Scalars['Float']['output'];
    id: Scalars['ID']['output'];
    name: Scalars['String']['output'];
    symbol: Scalars['String']['output'];
};
export type PaymentEvmInvoiceModel = {
    __typename?: 'PaymentEvmInvoiceModel';
    account: Scalars['String']['output'];
    amount: PaymentAmountModel;
    amountId: Scalars['ID']['output'];
    chainId: Scalars['String']['output'];
    createdDate?: Maybe<Scalars['DateTime']['output']>;
    endDate?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    plan: PaymentPlanModel;
    startDate?: Maybe<Scalars['DateTime']['output']>;
    updatedDate?: Maybe<Scalars['DateTime']['output']>;
};
export type PaymentInvoiceModel = {
    __typename?: 'PaymentInvoiceModel';
    account: Scalars['String']['output'];
    amount: PaymentAmountModel;
    amountId: Scalars['ID']['output'];
    chainId: Scalars['String']['output'];
    createdDate?: Maybe<Scalars['DateTime']['output']>;
    endDate?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    plan: PaymentPlanModel;
    startDate?: Maybe<Scalars['DateTime']['output']>;
    updatedDate?: Maybe<Scalars['DateTime']['output']>;
};
export type PaymentPlanModel = {
    __typename?: 'PaymentPlanModel';
    id: Scalars['ID']['output'];
    invoices: PaymentInvoiceModel;
    name: Scalars['String']['output'];
};
export type PlanModel = {
    __typename?: 'PlanModel';
    archivedPublications?: Maybe<Array<PublicationModel>>;
    archivedPublicationsCount: Scalars['Float']['output'];
    canceledPublications?: Maybe<Array<PublicationModel>>;
    channel?: Maybe<TelegramChannelModel>;
    channelId: Scalars['String']['output'];
    completedPublications?: Maybe<Array<PublicationModel>>;
    createdDate?: Maybe<Scalars['DateTime']['output']>;
    createdPublications?: Maybe<Array<PublicationModel>>;
    createdPublicationsCount: Scalars['Float']['output'];
    deletedDate?: Maybe<Scalars['DateTime']['output']>;
    endDate?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    isDeleted: Scalars['Boolean']['output'];
    name: Scalars['String']['output'];
    plannedPublications?: Maybe<Array<PublicationModel>>;
    plannedPublicationsCount: Scalars['Float']['output'];
    publications: Array<PublicationModel>;
    publishedPublications?: Maybe<Array<PublicationModel>>;
    publishedPublicationsCount: Scalars['Float']['output'];
    startDate?: Maybe<Scalars['DateTime']['output']>;
    totalPublications?: Maybe<Array<PublicationModel>>;
    totalPublicationsCount: Scalars['Float']['output'];
    updatedDate?: Maybe<Scalars['DateTime']['output']>;
};
export type PlanModelPublicationsArgs = {
    limit?: InputMaybe<Scalars['Float']['input']>;
    offset?: InputMaybe<Scalars['Float']['input']>;
};
export type PresignedGetObjectInput = {
    bucketName: Scalars['String']['input'];
    objectName: Scalars['String']['input'];
};
export type PresignedPutObjectInput = {
    bucketName: Scalars['String']['input'];
    objectName: Scalars['String']['input'];
};
export type PresignedUrl = {
    __typename?: 'PresignedUrl';
    url: Scalars['String']['output'];
};
export type PublicationActionOrderExecutionModel = {
    __typename?: 'PublicationActionOrderExecutionModel';
    createdAt?: Maybe<Scalars['DateTime']['output']>;
    endAt?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    isDeleted?: Maybe<Scalars['Boolean']['output']>;
    order?: Maybe<PublicationActionOrderModel>;
    startAt?: Maybe<Scalars['DateTime']['output']>;
    status?: Maybe<Scalars['String']['output']>;
    telegramAppId: Scalars['String']['output'];
    updatedAt?: Maybe<Scalars['DateTime']['output']>;
};
export type PublicationActionOrderModel = {
    __typename?: 'PublicationActionOrderModel';
    amount: Scalars['ID']['output'];
    amountId: Scalars['ID']['output'];
    archivedExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    archivedExecutionsCount?: Maybe<Scalars['Float']['output']>;
    canceledExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    canceledExecutionsCount?: Maybe<Scalars['Float']['output']>;
    completed?: Maybe<Scalars['Boolean']['output']>;
    completedExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    completedExecutionsCount?: Maybe<Scalars['Float']['output']>;
    count: Scalars['Float']['output'];
    createdAt?: Maybe<Scalars['DateTime']['output']>;
    createdExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    createdExecutionsCount?: Maybe<Scalars['Float']['output']>;
    endAt?: Maybe<Scalars['DateTime']['output']>;
    executions?: Maybe<PublicationActionOrderExecutionModel>;
    id: Scalars['ID']['output'];
    isDeleted?: Maybe<Scalars['Boolean']['output']>;
    processedExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    processedExecutionsCount?: Maybe<Scalars['Float']['output']>;
    publication?: Maybe<PublicationModel>;
    startAt?: Maybe<Scalars['DateTime']['output']>;
    status?: Maybe<Scalars['String']['output']>;
    totalExecutions?: Maybe<Array<PublicationActionOrderExecutionModel>>;
    totalExecutionsCount?: Maybe<Scalars['Float']['output']>;
    updatedAt?: Maybe<Scalars['DateTime']['output']>;
};
export type PublicationEmojiInput = {
    emoji: Scalars['String']['input'];
};
export type PublicationJobModel = {
    __typename?: 'PublicationJobModel';
    createdAt?: Maybe<Scalars['DateTime']['output']>;
    endAt?: Maybe<Scalars['DateTime']['output']>;
    endDate?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    isDeleted: Scalars['Boolean']['output'];
    jobId: Scalars['String']['output'];
    startAt?: Maybe<Scalars['DateTime']['output']>;
    startDate?: Maybe<Scalars['DateTime']['output']>;
    updatedAt?: Maybe<Scalars['DateTime']['output']>;
};
export type PublicationModel = {
    __typename?: 'PublicationModel';
    archivedOrders?: Maybe<Array<PublicationActionOrderModel>>;
    archivedOrdersCount?: Maybe<Scalars['Float']['output']>;
    canceledOrders?: Maybe<Array<PublicationActionOrderModel>>;
    canceledOrdersCount?: Maybe<Scalars['Float']['output']>;
    channel?: Maybe<TelegramChannelModel>;
    channelId?: Maybe<Scalars['String']['output']>;
    completedOrders?: Maybe<Array<PublicationActionOrderModel>>;
    completedOrdersCount?: Maybe<Scalars['Float']['output']>;
    content?: Maybe<ContentModel>;
    createdAt?: Maybe<Scalars['DateTime']['output']>;
    createdOrders?: Maybe<Array<PublicationActionOrderModel>>;
    createdOrdersCount?: Maybe<Scalars['Float']['output']>;
    endAt?: Maybe<Scalars['DateTime']['output']>;
    endDate?: Maybe<Scalars['DateTime']['output']>;
    id: Scalars['ID']['output'];
    isDeleted: Scalars['Boolean']['output'];
    jobs: PublicationJobModel;
    orders?: Maybe<Array<PublicationActionOrderModel>>;
    plan: PlanModel;
    postId?: Maybe<Scalars['String']['output']>;
    processedOrders?: Maybe<Array<PublicationActionOrderModel>>;
    processedOrdersCount?: Maybe<Scalars['Float']['output']>;
    startAt?: Maybe<Scalars['DateTime']['output']>;
    startDate?: Maybe<Scalars['DateTime']['output']>;
    status: Scalars['String']['output'];
    totalOrdersCount?: Maybe<Scalars['Float']['output']>;
    updatedAt?: Maybe<Scalars['DateTime']['output']>;
};
export type Query = {
    __typename?: 'Query';
    getAdminedPublicChannelsById: Array<AdminedPublicChannelModel>;
    getBalanceByAccount: BalanceModel;
    getContentById: ContentModel;
    getPaymentCurrencies: Array<PaymentCurrencyModel>;
    getPaymentEvmInvoiceById: PaymentEvmInvoiceModel;
    getPaymentEvmInvoicesByAccount: Array<PaymentEvmInvoiceModel>;
    getPaymentPlanById: PaymentPlanModel;
    getPlanById: PlanModel;
    getPlansByChannelId: Array<PlanModel>;
    getPublicationById: PublicationModel;
    getPublicationEmojisOrderById: PublicationActionOrderModel;
    getPublicationEmojisOrderExecutionById: PublicationActionOrderExecutionModel;
    getPublicationEmojisOrderExecutionsByTelegramAppId: Array<PublicationActionOrderExecutionModel>;
    getPublicationJoinsOrderById: PublicationActionOrderModel;
    getPublicationJoinsOrderExecutionById: PublicationActionOrderExecutionModel;
    getPublicationViewsOrderById: PublicationActionOrderModel;
    getPublicationViewsOrderExecutionById: PublicationActionOrderExecutionModel;
    getPublicationsByChannelId: Array<PublicationModel>;
    getPublicationsByPlanId: Array<PublicationModel>;
    getTelegramAppById: TelegramAppModel;
    getTelegramAppsByAccount: Array<TelegramAppModel>;
    getTelegramAppsCountByAccount: GetTelegramAppsCountByAccountOutput;
    getTelegramChannelById: TelegramChannelModel;
    getTelegramChannelsByAccount: Array<TelegramChannelModel>;
    getTelegramChannelsCountByAccount: GetTelegramChannelsCountByAccountOutput;
    presignedGetObject: PresignedUrl;
    presignedPutObject: PresignedUrl;
};
export type QueryGetAdminedPublicChannelsByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetContentByIdArgs = {
    id: Scalars['String']['input'];
};
export type QueryGetPaymentCurrenciesArgs = {
    getPaymentCurrenciesData: GetPaymentCurrenciesInput;
};
export type QueryGetPaymentEvmInvoiceByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPaymentPlanByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPlanByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPlansByChannelIdArgs = {
    channelId: Scalars['String']['input'];
};
export type QueryGetPublicationByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationEmojisOrderByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationEmojisOrderExecutionByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationEmojisOrderExecutionsByTelegramAppIdArgs = {
    telegramAppId: Scalars['String']['input'];
};
export type QueryGetPublicationJoinsOrderByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationJoinsOrderExecutionByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationViewsOrderByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationViewsOrderExecutionByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetPublicationsByChannelIdArgs = {
    channelId: Scalars['String']['input'];
    limit?: InputMaybe<Scalars['Float']['input']>;
    offset?: InputMaybe<Scalars['Float']['input']>;
};
export type QueryGetPublicationsByPlanIdArgs = {
    limit?: InputMaybe<Scalars['Float']['input']>;
    offset?: InputMaybe<Scalars['Float']['input']>;
    planId: Scalars['String']['input'];
};
export type QueryGetTelegramAppByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryGetTelegramChannelByIdArgs = {
    id: Scalars['ID']['input'];
};
export type QueryPresignedGetObjectArgs = {
    presignedGetObject: PresignedGetObjectInput;
};
export type QueryPresignedPutObjectArgs = {
    presignedPutObject: PresignedPutObjectInput;
};
export type ReactionEmojiModel = {
    __typename?: 'ReactionEmojiModel';
    emoji: Scalars['String']['output'];
    type: Scalars['String']['output'];
};
export type ReactionFromMessageModel = {
    __typename?: 'ReactionFromMessageModel';
    count: Scalars['Int']['output'];
    reactionEmoji?: Maybe<ReactionEmojiModel>;
};
export type SendCodeByIdOutput = {
    __typename?: 'SendCodeByIdOutput';
    isCodeVIaApp: Scalars['Boolean']['output'];
    phoneCodeHash: Scalars['String']['output'];
    sent: Scalars['Boolean']['output'];
};
export type TelegramAppModel = {
    __typename?: 'TelegramAppModel';
    account: Scalars['String']['output'];
    active: Scalars['Boolean']['output'];
    adminedPublicChannels: Array<AdminedPublicChannelModel>;
    apiHash: Scalars['String']['output'];
    apiId: Scalars['String']['output'];
    channels: Array<TelegramChannelModel>;
    createdAt: Scalars['DateTime']['output'];
    id: Scalars['ID']['output'];
    isDeleted: Scalars['Boolean']['output'];
    password: Scalars['String']['output'];
    phone: Scalars['String']['output'];
    phoneCodeHash: Scalars['String']['output'];
    sessionString: Scalars['String']['output'];
    updatedAt: Scalars['DateTime']['output'];
};
export type TelegramChannelInfoModel = {
    __typename?: 'TelegramChannelInfoModel';
    about: Scalars['String']['output'];
    adminsCount: Scalars['Int']['output'];
    antispam: Scalars['Boolean']['output'];
    bannedCount: Scalars['Int']['output'];
    blocked: Scalars['Boolean']['output'];
    hiddenPrehistory: Scalars['Boolean']['output'];
    kickedCount: Scalars['Int']['output'];
    linkedChatId?: Maybe<Scalars['Int']['output']>;
    onlineCount?: Maybe<Scalars['Int']['output']>;
    participantsCount: Scalars['Int']['output'];
    participantsHidden: Scalars['Boolean']['output'];
    pinnedMsgId?: Maybe<Scalars['Int']['output']>;
    unreadCount: Scalars['Int']['output'];
};
export type TelegramChannelModel = {
    __typename?: 'TelegramChannelModel';
    accessHash: Scalars['String']['output'];
    account: Scalars['String']['output'];
    app: TelegramAppModel;
    channel: TelegramChannelModel;
    channelId: Scalars['String']['output'];
    createdAt: Scalars['DateTime']['output'];
    history?: Maybe<Array<MessagesHistoryModel>>;
    id: Scalars['ID']['output'];
    info?: Maybe<TelegramChannelInfoModel>;
    isDeleted: Scalars['Boolean']['output'];
    selected: Scalars['Boolean']['output'];
    updatedAt: Scalars['DateTime']['output'];
    username: Scalars['String']['output'];
};
export type TelegramChannelModelHistoryArgs = {
    limit?: InputMaybe<Scalars['Int']['input']>;
    offset?: InputMaybe<Scalars['Int']['input']>;
};
export type UpdatePlanInput = {
    channelId: Scalars['String']['input'];
    endDate?: InputMaybe<Scalars['String']['input']>;
    id: Scalars['ID']['input'];
    name: Scalars['String']['input'];
    startDate?: InputMaybe<Scalars['String']['input']>;
};
export type UpdatePublicationInput = {
    channelId: Scalars['String']['input'];
    contentId: Scalars['String']['input'];
    endDate?: InputMaybe<Scalars['String']['input']>;
    id: Scalars['ID']['input'];
    planId: Scalars['String']['input'];
    startDate?: InputMaybe<Scalars['String']['input']>;
};
export type UpdateTelegramChannelByIdInput = {
    accessHash: Scalars['String']['input'];
    account: Scalars['String']['input'];
    active: Scalars['Boolean']['input'];
    appId: Scalars['String']['input'];
    channelId: Scalars['String']['input'];
    id: Scalars['ID']['input'];
    raw: Scalars['String']['input'];
    selected: Scalars['Boolean']['input'];
    username: Scalars['String']['input'];
};
export type VerifyCodeByIdOutput = {
    __typename?: 'VerifyCodeByIdOutput';
    verified: Scalars['Boolean']['output'];
};
export type CreateContentMutationVariables = Exact<{
    createContentData: CreateContentInput;
}>;
export type CreateContentMutation = {
    __typename?: 'Mutation';
    createContent: {
        __typename?: 'ContentModel';
        id: string;
        versionId: string;
        raw: string;
    };
};
export type CreatePublicationEmojisOrderMutationVariables = Exact<{
    createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput;
}>;
export type CreatePublicationEmojisOrderMutation = {
    __typename?: 'Mutation';
    createPublicationEmojisOrder: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
    };
};
export type CreatePublicationEmojisOrderExecutionMutationVariables = Exact<{
    createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput;
}>;
export type CreatePublicationEmojisOrderExecutionMutation = {
    __typename?: 'Mutation';
    createPublicationEmojisOrderExecution: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
    };
};
export type CreatePublicationJoinsOrderMutationVariables = Exact<{
    createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput;
}>;
export type CreatePublicationJoinsOrderMutation = {
    __typename?: 'Mutation';
    createPublicationJoinsOrder: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
    };
};
export type CreatePublicationJoinsOrderExecutionMutationVariables = Exact<{
    createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput;
}>;
export type CreatePublicationJoinsOrderExecutionMutation = {
    __typename?: 'Mutation';
    createPublicationJoinsOrderExecution: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
    };
};
export type CreatePublicationViewsOrderMutationVariables = Exact<{
    createPublicationViewsOrderData: CreatePublicationViewsOrderInput;
}>;
export type CreatePublicationViewsOrderMutation = {
    __typename?: 'Mutation';
    createPublicationViewsOrder: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
    };
};
export type CreatePublicationViewsOrderExecutionMutationVariables = Exact<{
    createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput;
}>;
export type CreatePublicationViewsOrderExecutionMutation = {
    __typename?: 'Mutation';
    createPublicationViewsOrderExecution: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
    };
};
export type GetPublicationEmojisOrderByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationEmojisOrderByIdQuery = {
    __typename?: 'Query';
    getPublicationEmojisOrderById: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
        publication?: {
            __typename?: 'PublicationModel';
            id: string;
        } | null;
        executions?: {
            __typename?: 'PublicationActionOrderExecutionModel';
            id: string;
            status?: string | null;
        } | null;
    };
};
export type GetPublicationEmojisOrderExecutionByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationEmojisOrderExecutionByIdQuery = {
    __typename?: 'Query';
    getPublicationEmojisOrderExecutionById: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
        telegramAppId: string;
        order?: {
            __typename?: 'PublicationActionOrderModel';
            id: string;
        } | null;
    };
};
export type GetPublicationEmojisOrderExecutionsByTelegramAppIdQueryVariables = Exact<{
    telegramAppId: Scalars['String']['input'];
}>;
export type GetPublicationEmojisOrderExecutionsByTelegramAppIdQuery = {
    __typename?: 'Query';
    getPublicationEmojisOrderExecutionsByTelegramAppId: Array<{
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
        telegramAppId: string;
        order?: {
            __typename?: 'PublicationActionOrderModel';
            id: string;
        } | null;
    }>;
};
export type GetPublicationJoinsOrderByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationJoinsOrderByIdQuery = {
    __typename?: 'Query';
    getPublicationJoinsOrderById: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
        publication?: {
            __typename?: 'PublicationModel';
            id: string;
        } | null;
    };
};
export type GetPublicationJoinsOrderExecutionByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationJoinsOrderExecutionByIdQuery = {
    __typename?: 'Query';
    getPublicationJoinsOrderExecutionById: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
        telegramAppId: string;
        order?: {
            __typename?: 'PublicationActionOrderModel';
            id: string;
        } | null;
    };
};
export type GetPublicationViewsOrderByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationViewsOrderByIdQuery = {
    __typename?: 'Query';
    getPublicationViewsOrderById: {
        __typename?: 'PublicationActionOrderModel';
        id: string;
        count: number;
        publication?: {
            __typename?: 'PublicationModel';
            id: string;
        } | null;
    };
};
export type GetPublicationViewsOrderExecutionByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationViewsOrderExecutionByIdQuery = {
    __typename?: 'Query';
    getPublicationViewsOrderExecutionById: {
        __typename?: 'PublicationActionOrderExecutionModel';
        id: string;
        telegramAppId: string;
        order?: {
            __typename?: 'PublicationActionOrderModel';
            id: string;
        } | null;
    };
};
export type CreatePlanMutationVariables = Exact<{
    createPlanData: CreatePlanInput;
}>;
export type CreatePlanMutation = {
    __typename?: 'Mutation';
    createPlan: {
        __typename?: 'PlanModel';
        id: string;
        name: string;
        startDate?: any | null;
        endDate?: any | null;
        channel?: {
            __typename?: 'TelegramChannelModel';
            id: string;
        } | null;
    };
};
export type DeletePlanByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type DeletePlanByIdMutation = {
    __typename?: 'Mutation';
    deletePlanById: {
        __typename?: 'PlanModel';
        id: string;
    };
};
export type UpdatePlanByIdMutationVariables = Exact<{
    updatePlanData: UpdatePlanInput;
}>;
export type UpdatePlanByIdMutation = {
    __typename?: 'Mutation';
    updatePlanById: {
        __typename?: 'PlanModel';
        id: string;
        name: string;
        startDate?: any | null;
        endDate?: any | null;
        channel?: {
            __typename?: 'TelegramChannelModel';
            id: string;
        } | null;
    };
};
export type GetPlanByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPlanByIdQuery = {
    __typename?: 'Query';
    getPlanById: {
        __typename?: 'PlanModel';
        id: string;
        name: string;
        startDate?: any | null;
        endDate?: any | null;
        totalPublicationsCount: number;
        archivedPublicationsCount: number;
        createdPublicationsCount: number;
        plannedPublicationsCount: number;
        publishedPublicationsCount: number;
        channel?: {
            __typename?: 'TelegramChannelModel';
            id: string;
            app: {
                __typename?: 'TelegramAppModel';
                id: string;
            };
        } | null;
    };
};
export type GetPlansByChannelIdQueryVariables = Exact<{
    channelId: Scalars['String']['input'];
}>;
export type GetPlansByChannelIdQuery = {
    __typename?: 'Query';
    getPlansByChannelId: Array<{
        __typename?: 'PlanModel';
        id: string;
        name: string;
        startDate?: any | null;
        endDate?: any | null;
        totalPublicationsCount: number;
        archivedPublicationsCount: number;
        createdPublicationsCount: number;
        plannedPublicationsCount: number;
        publishedPublicationsCount: number;
        channel?: {
            __typename?: 'TelegramChannelModel';
            app: {
                __typename?: 'TelegramAppModel';
                id: string;
            };
        } | null;
    }>;
};
export type CreatePublicationMutationVariables = Exact<{
    createPublicationData: CreatePublicationInput;
}>;
export type CreatePublicationMutation = {
    __typename?: 'Mutation';
    createPublication: {
        __typename?: 'PublicationModel';
        id: string;
    };
};
export type DeletePublicationByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type DeletePublicationByIdMutation = {
    __typename?: 'Mutation';
    deletePublicationById: {
        __typename?: 'DeletePublicationOutput';
        id: string;
    };
};
export type PublishPublicationByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type PublishPublicationByIdMutation = {
    __typename?: 'Mutation';
    publishPublicationById: {
        __typename?: 'PublicationModel';
        id: string;
    };
};
export type UpdatePublicationByIdMutationVariables = Exact<{
    updatePublicationData: UpdatePublicationInput;
}>;
export type UpdatePublicationByIdMutation = {
    __typename?: 'Mutation';
    updatePublicationById: {
        __typename?: 'PublicationModel';
        id: string;
    };
};
export type GetPublicationByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPublicationByIdQuery = {
    __typename?: 'Query';
    getPublicationById: {
        __typename?: 'PublicationModel';
        id: string;
        postId?: string | null;
        status: string;
        startDate?: any | null;
        endDate?: any | null;
        content?: {
            __typename?: 'ContentModel';
            id: string;
            versionId: string;
            raw: string;
        } | null;
        plan: {
            __typename?: 'PlanModel';
            id: string;
            name: string;
            startDate?: any | null;
            endDate?: any | null;
        };
        channel?: {
            __typename?: 'TelegramChannelModel';
            id: string;
            username: string;
        } | null;
        orders?: Array<{
            __typename?: 'PublicationActionOrderModel';
            id: string;
            count: number;
            completed?: boolean | null;
            totalExecutionsCount?: number | null;
            archivedExecutionsCount?: number | null;
            createdExecutionsCount?: number | null;
            processedExecutionsCount?: number | null;
            completedExecutionsCount?: number | null;
            canceledExecutionsCount?: number | null;
            status?: string | null;
        }> | null;
    };
};
export type GetPublicationsByPlanIdQueryVariables = Exact<{
    planId: Scalars['String']['input'];
    offset?: InputMaybe<Scalars['Float']['input']>;
    limit?: InputMaybe<Scalars['Float']['input']>;
}>;
export type GetPublicationsByPlanIdQuery = {
    __typename?: 'Query';
    getPublicationsByPlanId: Array<{
        __typename?: 'PublicationModel';
        id: string;
        postId?: string | null;
        status: string;
        startDate?: any | null;
        endDate?: any | null;
        content?: {
            __typename?: 'ContentModel';
            id: string;
        } | null;
        plan: {
            __typename?: 'PlanModel';
            id: string;
            name: string;
            startDate?: any | null;
            endDate?: any | null;
        };
        channel?: {
            __typename?: 'TelegramChannelModel';
            id: string;
            username: string;
        } | null;
    }>;
};
export type PresignedGetObjectQueryVariables = Exact<{
    presignedGetObject: PresignedGetObjectInput;
}>;
export type PresignedGetObjectQuery = {
    __typename?: 'Query';
    presignedGetObject: {
        __typename?: 'PresignedUrl';
        url: string;
    };
};
export type PresignedPutObjectQueryVariables = Exact<{
    presignedPutObject: PresignedPutObjectInput;
}>;
export type PresignedPutObjectQuery = {
    __typename?: 'Query';
    presignedPutObject: {
        __typename?: 'PresignedUrl';
        url: string;
    };
};
export type GetPaymentCurrenciesQueryVariables = Exact<{
    getPaymentCurrenciesData: GetPaymentCurrenciesInput;
}>;
export type GetPaymentCurrenciesQuery = {
    __typename?: 'Query';
    getPaymentCurrencies: Array<{
        __typename?: 'PaymentCurrencyModel';
        id: string;
        name: string;
        symbol: string;
    }>;
};
export type CreatePaymentEvmInvoiceMutationVariables = Exact<{
    createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput;
}>;
export type CreatePaymentEvmInvoiceMutation = {
    __typename?: 'Mutation';
    createPaymentEvmInvoice: {
        __typename?: 'PaymentEvmInvoiceModel';
        id: string;
    };
};
export type GetPaymentEvmInvoiceByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetPaymentEvmInvoiceByIdQuery = {
    __typename?: 'Query';
    getPaymentEvmInvoiceById: {
        __typename?: 'PaymentEvmInvoiceModel';
        id: string;
        account: string;
        chainId: string;
        createdDate?: any | null;
        updatedDate?: any | null;
        startDate?: any | null;
        endDate?: any | null;
        amount: {
            __typename?: 'PaymentAmountModel';
            id: string;
            value: number;
            currency: {
                __typename?: 'PaymentCurrencyModel';
                id: string;
                name: string;
                symbol: string;
            };
        };
    };
};
export type GetPaymentEvmInvoicesByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetPaymentEvmInvoicesByAccountQuery = {
    __typename?: 'Query';
    getPaymentEvmInvoicesByAccount: Array<{
        __typename?: 'PaymentEvmInvoiceModel';
        id: string;
        account: string;
        chainId: string;
        createdDate?: any | null;
        updatedDate?: any | null;
        startDate?: any | null;
        endDate?: any | null;
        amount: {
            __typename?: 'PaymentAmountModel';
            id: string;
            value: number;
            currency: {
                __typename?: 'PaymentCurrencyModel';
                id: string;
                name: string;
                symbol: string;
            };
        };
    }>;
};
export type GetBalanceByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetBalanceByAccountQuery = {
    __typename?: 'Query';
    getBalanceByAccount: {
        __typename?: 'BalanceModel';
        balance: number;
    };
};
export type CreateTelegramAppMutationVariables = Exact<{
    createTelegramAppData: CreateTelegramAppInput;
}>;
export type CreateTelegramAppMutation = {
    __typename?: 'Mutation';
    createTelegramApp: {
        __typename?: 'TelegramAppModel';
        id: string;
    };
};
export type DeactivateByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type DeactivateByIdMutation = {
    __typename?: 'Mutation';
    deactivateById: {
        __typename?: 'DeactivateByIdOutput';
        active: boolean;
    };
};
export type DeleteTelegramAppByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type DeleteTelegramAppByIdMutation = {
    __typename?: 'Mutation';
    deleteTelegramAppById: {
        __typename?: 'DeleteTelegramAppByIdOutput';
        id: string;
    };
};
export type SendCodeByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type SendCodeByIdMutation = {
    __typename?: 'Mutation';
    sendCodeById: {
        __typename?: 'SendCodeByIdOutput';
        sent: boolean;
    };
};
export type VerifyCodeByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
    code: Scalars['String']['input'];
}>;
export type VerifyCodeByIdMutation = {
    __typename?: 'Mutation';
    verifyCodeById: {
        __typename?: 'VerifyCodeByIdOutput';
        verified: boolean;
    };
};
export type GetAdminedPublicChannelsByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetAdminedPublicChannelsByIdQuery = {
    __typename?: 'Query';
    getAdminedPublicChannelsById: Array<{
        __typename?: 'AdminedPublicChannelModel';
        title: string;
        participantsCount: number;
        username: string;
        accessHash: string;
        creator: boolean;
        channelId: string;
        date: string;
    }>;
};
export type GetTelegramAppByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetTelegramAppByIdQuery = {
    __typename?: 'Query';
    getTelegramAppById: {
        __typename?: 'TelegramAppModel';
        id: string;
        apiId: string;
        apiHash: string;
        account: string;
        active: boolean;
        phone: string;
    };
};
export type GetTelegramAppsByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetTelegramAppsByAccountQuery = {
    __typename?: 'Query';
    getTelegramAppsByAccount: Array<{
        __typename?: 'TelegramAppModel';
        id: string;
        apiId: string;
        apiHash: string;
        phone: string;
        active: boolean;
    }>;
};
export type GetTelegramAppsCountByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetTelegramAppsCountByAccountQuery = {
    __typename?: 'Query';
    getTelegramAppsCountByAccount: {
        __typename?: 'GetTelegramAppsCountByAccountOutput';
        count: number;
    };
};
export type CreateTelegramChannelsMutationVariables = Exact<{
    createTelegramChannelsData: CreateTelegramChannelsInput;
}>;
export type CreateTelegramChannelsMutation = {
    __typename?: 'Mutation';
    createTelegramChannels: {
        __typename?: 'CreateTelegramChannelsOutput';
        channels: Array<{
            __typename?: 'CreateTelegramChannelByIdOutput';
            id: string;
            username: string;
        }>;
    };
};
export type DeleteTelegramChannelByIdMutationVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type DeleteTelegramChannelByIdMutation = {
    __typename?: 'Mutation';
    deleteTelegramChannelById: {
        __typename?: 'TelegramChannelModel';
        id: string;
    };
};
export type UpdateTelegramChannelByIdMutationVariables = Exact<{
    updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
}>;
export type UpdateTelegramChannelByIdMutation = {
    __typename?: 'Mutation';
    updateTelegramChannelById: {
        __typename?: 'TelegramChannelModel';
        id: string;
        username: string;
    };
};
export type GetTelegramChannelByIdQueryVariables = Exact<{
    id: Scalars['ID']['input'];
}>;
export type GetTelegramChannelByIdQuery = {
    __typename?: 'Query';
    getTelegramChannelById: {
        __typename?: 'TelegramChannelModel';
        id: string;
        accessHash: string;
        account: string;
        channelId: string;
        selected: boolean;
        username: string;
        info?: {
            __typename?: 'TelegramChannelInfoModel';
            blocked: boolean;
            hiddenPrehistory: boolean;
            antispam: boolean;
            participantsHidden: boolean;
            about: string;
            participantsCount: number;
            adminsCount: number;
            kickedCount: number;
            bannedCount: number;
            onlineCount?: number | null;
            unreadCount: number;
            pinnedMsgId?: number | null;
            linkedChatId?: number | null;
        } | null;
        history?: Array<{
            __typename?: 'MessagesHistoryModel';
            id: number;
            type: string;
            text: string;
            reactions?: Array<{
                __typename?: 'ReactionFromMessageModel';
                count: number;
                reactionEmoji?: {
                    __typename?: 'ReactionEmojiModel';
                    type: string;
                    emoji: string;
                } | null;
            }> | null;
        }> | null;
    };
};
export type GetTelegramChannelsByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetTelegramChannelsByAccountQuery = {
    __typename?: 'Query';
    getTelegramChannelsByAccount: Array<{
        __typename?: 'TelegramChannelModel';
        id: string;
        accessHash: string;
        account: string;
        channelId: string;
        selected: boolean;
        username: string;
        app: {
            __typename?: 'TelegramAppModel';
            id: string;
            phone: string;
        };
    }>;
};
export type GetTelegramChannelsCountByAccountQueryVariables = Exact<{
    [key: string]: never;
}>;
export type GetTelegramChannelsCountByAccountQuery = {
    __typename?: 'Query';
    getTelegramChannelsCountByAccount: {
        __typename?: 'GetTelegramChannelsCountByAccountOutput';
        count: number;
    };
};
export declare const CreateContentDocument: DocumentNode<CreateContentMutation, Exact<{
    createContentData: CreateContentInput;
}>>;
export declare const CreatePublicationEmojisOrderDocument: DocumentNode<CreatePublicationEmojisOrderMutation, Exact<{
    createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput;
}>>;
export declare const CreatePublicationEmojisOrderExecutionDocument: DocumentNode<CreatePublicationEmojisOrderExecutionMutation, Exact<{
    createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput;
}>>;
export declare const CreatePublicationJoinsOrderDocument: DocumentNode<CreatePublicationJoinsOrderMutation, Exact<{
    createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput;
}>>;
export declare const CreatePublicationJoinsOrderExecutionDocument: DocumentNode<CreatePublicationJoinsOrderExecutionMutation, Exact<{
    createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput;
}>>;
export declare const CreatePublicationViewsOrderDocument: DocumentNode<CreatePublicationViewsOrderMutation, Exact<{
    createPublicationViewsOrderData: CreatePublicationViewsOrderInput;
}>>;
export declare const CreatePublicationViewsOrderExecutionDocument: DocumentNode<CreatePublicationViewsOrderExecutionMutation, Exact<{
    createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput;
}>>;
export declare const GetPublicationEmojisOrderByIdDocument: DocumentNode<GetPublicationEmojisOrderByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationEmojisOrderExecutionByIdDocument: DocumentNode<GetPublicationEmojisOrderExecutionByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationEmojisOrderExecutionsByTelegramAppIdDocument: DocumentNode<GetPublicationEmojisOrderExecutionsByTelegramAppIdQuery, Exact<{
    telegramAppId: Scalars['String']['input'];
}>>;
export declare const GetPublicationJoinsOrderByIdDocument: DocumentNode<GetPublicationJoinsOrderByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationJoinsOrderExecutionByIdDocument: DocumentNode<GetPublicationJoinsOrderExecutionByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationViewsOrderByIdDocument: DocumentNode<GetPublicationViewsOrderByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationViewsOrderExecutionByIdDocument: DocumentNode<GetPublicationViewsOrderExecutionByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const CreatePlanDocument: DocumentNode<CreatePlanMutation, Exact<{
    createPlanData: CreatePlanInput;
}>>;
export declare const DeletePlanByIdDocument: DocumentNode<DeletePlanByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const UpdatePlanByIdDocument: DocumentNode<UpdatePlanByIdMutation, Exact<{
    updatePlanData: UpdatePlanInput;
}>>;
export declare const GetPlanByIdDocument: DocumentNode<GetPlanByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPlansByChannelIdDocument: DocumentNode<GetPlansByChannelIdQuery, Exact<{
    channelId: Scalars['String']['input'];
}>>;
export declare const CreatePublicationDocument: DocumentNode<CreatePublicationMutation, Exact<{
    createPublicationData: CreatePublicationInput;
}>>;
export declare const DeletePublicationByIdDocument: DocumentNode<DeletePublicationByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const PublishPublicationByIdDocument: DocumentNode<PublishPublicationByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const UpdatePublicationByIdDocument: DocumentNode<UpdatePublicationByIdMutation, Exact<{
    updatePublicationData: UpdatePublicationInput;
}>>;
export declare const GetPublicationByIdDocument: DocumentNode<GetPublicationByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPublicationsByPlanIdDocument: DocumentNode<GetPublicationsByPlanIdQuery, Exact<{
    planId: Scalars['String']['input'];
    offset?: InputMaybe<number> | undefined;
    limit?: InputMaybe<number> | undefined;
}>>;
export declare const PresignedGetObjectDocument: DocumentNode<PresignedGetObjectQuery, Exact<{
    presignedGetObject: PresignedGetObjectInput;
}>>;
export declare const PresignedPutObjectDocument: DocumentNode<PresignedPutObjectQuery, Exact<{
    presignedPutObject: PresignedPutObjectInput;
}>>;
export declare const GetPaymentCurrenciesDocument: DocumentNode<GetPaymentCurrenciesQuery, Exact<{
    getPaymentCurrenciesData: GetPaymentCurrenciesInput;
}>>;
export declare const CreatePaymentEvmInvoiceDocument: DocumentNode<CreatePaymentEvmInvoiceMutation, Exact<{
    createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput;
}>>;
export declare const GetPaymentEvmInvoiceByIdDocument: DocumentNode<GetPaymentEvmInvoiceByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetPaymentEvmInvoicesByAccountDocument: DocumentNode<GetPaymentEvmInvoicesByAccountQuery, Exact<{
    [key: string]: never;
}>>;
export declare const GetBalanceByAccountDocument: DocumentNode<GetBalanceByAccountQuery, Exact<{
    [key: string]: never;
}>>;
export declare const CreateTelegramAppDocument: DocumentNode<CreateTelegramAppMutation, Exact<{
    createTelegramAppData: CreateTelegramAppInput;
}>>;
export declare const DeactivateByIdDocument: DocumentNode<DeactivateByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const DeleteTelegramAppByIdDocument: DocumentNode<DeleteTelegramAppByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const SendCodeByIdDocument: DocumentNode<SendCodeByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const VerifyCodeByIdDocument: DocumentNode<VerifyCodeByIdMutation, Exact<{
    id: Scalars['ID']['input'];
    code: Scalars['String']['input'];
}>>;
export declare const GetAdminedPublicChannelsByIdDocument: DocumentNode<GetAdminedPublicChannelsByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetTelegramAppByIdDocument: DocumentNode<GetTelegramAppByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetTelegramAppsByAccountDocument: DocumentNode<GetTelegramAppsByAccountQuery, Exact<{
    [key: string]: never;
}>>;
export declare const GetTelegramAppsCountByAccountDocument: DocumentNode<GetTelegramAppsCountByAccountQuery, Exact<{
    [key: string]: never;
}>>;
export declare const CreateTelegramChannelsDocument: DocumentNode<CreateTelegramChannelsMutation, Exact<{
    createTelegramChannelsData: CreateTelegramChannelsInput;
}>>;
export declare const DeleteTelegramChannelByIdDocument: DocumentNode<DeleteTelegramChannelByIdMutation, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const UpdateTelegramChannelByIdDocument: DocumentNode<UpdateTelegramChannelByIdMutation, Exact<{
    updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
}>>;
export declare const GetTelegramChannelByIdDocument: DocumentNode<GetTelegramChannelByIdQuery, Exact<{
    id: Scalars['ID']['input'];
}>>;
export declare const GetTelegramChannelsByAccountDocument: DocumentNode<GetTelegramChannelsByAccountQuery, Exact<{
    [key: string]: never;
}>>;
export declare const GetTelegramChannelsCountByAccountDocument: DocumentNode<GetTelegramChannelsCountByAccountQuery, Exact<{
    [key: string]: never;
}>>;
