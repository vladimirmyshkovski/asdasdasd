/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
  /** A date-time string at UTC, such as 2019-12-03T09:54:33Z, compliant with the date-time format. */
  DateTime: { input: any; output: any; }
};

export type AdminedPublicChannelModel = {
  __typename?: 'AdminedPublicChannelModel';
  accessHash: Scalars['String']['output'];
  channelId: Scalars['String']['output'];
  creator: Scalars['Boolean']['output'];
  date: Scalars['String']['output'];
  participantsCount: Scalars['Int']['output'];
  photo?: Maybe<Scalars['String']['output']>;
  title: Scalars['String']['output'];
  username: Scalars['String']['output'];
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

export type CreateInvitationInput = {
  email: Scalars['String']['input'];
  organizationId: Scalars['ID']['input'];
  roleId?: InputMaybe<Scalars['String']['input']>;
};

export type CreateOrganizationInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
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

export type CreateRoleInput = {
  name: Scalars['String']['input'];
  organizationId: Scalars['ID']['input'];
  permissions?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type CreateTeamInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  name: Scalars['String']['input'];
  organizationId: Scalars['ID']['input'];
  slug?: InputMaybe<Scalars['String']['input']>;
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

export type CustomRoleModel = {
  __typename?: 'CustomRoleModel';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  permissions: Array<Scalars['String']['output']>;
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

export type InvitationModel = {
  __typename?: 'InvitationModel';
  createdAt: Scalars['DateTime']['output'];
  email: Scalars['String']['output'];
  expiresAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  organizationId: Scalars['ID']['output'];
  role: Scalars['String']['output'];
  status: Scalars['String']['output'];
};

export type MemberModel = {
  __typename?: 'MemberModel';
  accountId: Scalars['ID']['output'];
  email: Scalars['String']['output'];
  joinedAt: Scalars['DateTime']['output'];
  role: Scalars['String']['output'];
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
  acceptInvitation: Scalars['String']['output'];
  createContent: ContentModel;
  createInvitation: InvitationModel;
  createOrganization: OrganizationModel;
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
  createRole: CustomRoleModel;
  createTeam: TeamModel;
  createTelegramApp: TelegramAppModel;
  createTelegramChannels: CreateTelegramChannelsOutput;
  deactivateById: DeactivateByIdOutput;
  deleteMember: Scalars['Boolean']['output'];
  deletePlanById: PlanModel;
  deletePublicationById: DeletePublicationOutput;
  deleteTeam: Scalars['Boolean']['output'];
  deleteTelegramAppById: DeleteTelegramAppByIdOutput;
  deleteTelegramChannelById: TelegramChannelModel;
  publishPublicationById: PublicationModel;
  sendCodeById: SendCodeByIdOutput;
  updateMember: MemberModel;
  updateOrganization: OrganizationModel;
  updatePlanById: PlanModel;
  updatePublicationById: PublicationModel;
  updateRole: CustomRoleModel;
  updateTeam: TeamModel;
  updateTelegramChannelById: TelegramChannelModel;
  verifyCodeById: VerifyCodeByIdOutput;
};


export type MutationAcceptInvitationArgs = {
  token: Scalars['String']['input'];
};


export type MutationCreateContentArgs = {
  createContentData: CreateContentInput;
};


export type MutationCreateInvitationArgs = {
  createInvitationData: CreateInvitationInput;
};


export type MutationCreateOrganizationArgs = {
  createOrganizationData: CreateOrganizationInput;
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


export type MutationCreateRoleArgs = {
  createRoleData: CreateRoleInput;
};


export type MutationCreateTeamArgs = {
  createTeamData: CreateTeamInput;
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


export type MutationDeleteMemberArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePlanByIdArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeletePublicationByIdArgs = {
  id: Scalars['ID']['input'];
};


export type MutationDeleteTeamArgs = {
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


export type MutationUpdateMemberArgs = {
  id: Scalars['ID']['input'];
  roleId: Scalars['ID']['input'];
};


export type MutationUpdateOrganizationArgs = {
  updateOrganizationData: UpdateOrganizationInput;
};


export type MutationUpdatePlanByIdArgs = {
  updatePlanData: UpdatePlanInput;
};


export type MutationUpdatePublicationByIdArgs = {
  updatePublicationData: UpdatePublicationInput;
};


export type MutationUpdateRoleArgs = {
  updateRoleData: UpdateRoleInput;
};


export type MutationUpdateTeamArgs = {
  updateTeamData: UpdateTeamInput;
};


export type MutationUpdateTelegramChannelByIdArgs = {
  updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
};


export type MutationVerifyCodeByIdArgs = {
  code: Scalars['String']['input'];
  id: Scalars['ID']['input'];
};

export type OrganizationModel = {
  __typename?: 'OrganizationModel';
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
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
  getInvitationByToken: InvitationModel;
  getMember: MemberModel;
  getOrganization: OrganizationModel;
  getOrganizations: Array<OrganizationModel>;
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
  getTeamsByOrgId: Array<TeamModel>;
  getTelegramAppById: TelegramAppModel;
  getTelegramAppsByAccount: Array<TelegramAppModel>;
  getTelegramAppsCountByAccount: GetTelegramAppsCountByAccountOutput;
  getTelegramChannelById: TelegramChannelModel;
  getTelegramChannelsByAccount: Array<TelegramChannelModel>;
  getTelegramChannelsCountByAccount: GetTelegramChannelsCountByAccountOutput;
  listInvitationsByOrgId: Array<InvitationModel>;
  listMembersByOrgId: Array<MemberModel>;
  listRolesByOrgId: Array<CustomRoleModel>;
  presignedGetObject: PresignedUrl;
  presignedPutObject: PresignedUrl;
};


export type QueryGetAdminedPublicChannelsByIdArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetContentByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryGetInvitationByTokenArgs = {
  token: Scalars['String']['input'];
};


export type QueryGetMemberArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetOrganizationArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetOrganizationsArgs = {
  accountId: Scalars['ID']['input'];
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


export type QueryGetTeamsByOrgIdArgs = {
  organizationId: Scalars['ID']['input'];
};


export type QueryGetTelegramAppByIdArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetTelegramChannelByIdArgs = {
  id: Scalars['ID']['input'];
};


export type QueryListInvitationsByOrgIdArgs = {
  organizationId: Scalars['ID']['input'];
};


export type QueryListMembersByOrgIdArgs = {
  organizationId: Scalars['ID']['input'];
};


export type QueryListRolesByOrgIdArgs = {
  organizationId: Scalars['ID']['input'];
};


export type QueryPresignedGetObjectArgs = {
  presignedGetObject: PresignedGetObjectInput;
};


export type QueryPresignedPutObjectArgs = {
  presignedPutObject: PresignedPutObjectInput;
};

export type ReactionEmojiModel = {
  __typename?: 'ReactionEmojiModel';
  emoji?: Maybe<Scalars['String']['output']>;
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

export type TeamMemberModel = {
  __typename?: 'TeamMemberModel';
  accountId: Scalars['ID']['output'];
  joinedAt: Scalars['DateTime']['output'];
  role: Scalars['String']['output'];
};

export type TeamModel = {
  __typename?: 'TeamModel';
  createdAt: Scalars['DateTime']['output'];
  description?: Maybe<Scalars['String']['output']>;
  id: Scalars['ID']['output'];
  members?: Maybe<Array<TeamMemberModel>>;
  name: Scalars['String']['output'];
  organizationId: Scalars['ID']['output'];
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

export type UpdateOrganizationInput = {
  description?: InputMaybe<Scalars['String']['input']>;
  id: Scalars['ID']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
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

export type UpdateRoleInput = {
  id: Scalars['ID']['input'];
  name?: InputMaybe<Scalars['String']['input']>;
  permissions?: InputMaybe<Array<Scalars['String']['input']>>;
};

export type UpdateTeamInput = {
  id: Scalars['ID']['input'];
  isPublic?: InputMaybe<Scalars['Boolean']['input']>;
  name?: InputMaybe<Scalars['String']['input']>;
  slug?: InputMaybe<Scalars['String']['input']>;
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

export type CreateRoleMutationVariables = Exact<{
  createRoleData: CreateRoleInput;
}>;


export type CreateRoleMutation = { __typename?: 'Mutation', createRole: { __typename?: 'CustomRoleModel', id: string, name: string, permissions: Array<string> } };

export type UpdateRoleMutationVariables = Exact<{
  updateRoleData: UpdateRoleInput;
}>;


export type UpdateRoleMutation = { __typename?: 'Mutation', updateRole: { __typename?: 'CustomRoleModel', id: string, name: string, permissions: Array<string> } };

export type ListRolesByOrgIdQueryVariables = Exact<{
  organizationId: Scalars['ID']['input'];
}>;


export type ListRolesByOrgIdQuery = { __typename?: 'Query', listRolesByOrgId: Array<{ __typename?: 'CustomRoleModel', id: string, name: string, permissions: Array<string> }> };

export type AcceptInvitationMutationVariables = Exact<{
  token: Scalars['String']['input'];
}>;


export type AcceptInvitationMutation = { __typename?: 'Mutation', acceptInvitation: string };

export type CreateInvitationMutationVariables = Exact<{
  createInvitationData: CreateInvitationInput;
}>;


export type CreateInvitationMutation = { __typename?: 'Mutation', createInvitation: { __typename?: 'InvitationModel', id: string, email: string, organizationId: string, role: string, status: string, expiresAt: any, createdAt: any } };

export type GetInvitationByTokenQueryVariables = Exact<{
  token: Scalars['String']['input'];
}>;


export type GetInvitationByTokenQuery = { __typename?: 'Query', getInvitationByToken: { __typename?: 'InvitationModel', id: string, email: string, organizationId: string, role: string, status: string, expiresAt: any, createdAt: any } };

export type ListInvitationsByOrgIdQueryVariables = Exact<{
  organizationId: Scalars['ID']['input'];
}>;


export type ListInvitationsByOrgIdQuery = { __typename?: 'Query', listInvitationsByOrgId: Array<{ __typename?: 'InvitationModel', id: string, email: string, organizationId: string, role: string, status: string, expiresAt: any, createdAt: any }> };

export type DeleteMemberMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteMemberMutation = { __typename?: 'Mutation', deleteMember: boolean };

export type UpdateMemberMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  roleId: Scalars['ID']['input'];
}>;


export type UpdateMemberMutation = { __typename?: 'Mutation', updateMember: { __typename?: 'MemberModel', accountId: string, email: string, joinedAt: any, role: string } };

export type GetMemberQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetMemberQuery = { __typename?: 'Query', getMember: { __typename?: 'MemberModel', accountId: string, email: string, joinedAt: any, role: string } };

export type ListMembersByOrgIdQueryVariables = Exact<{
  organizationId: Scalars['ID']['input'];
}>;


export type ListMembersByOrgIdQuery = { __typename?: 'Query', listMembersByOrgId: Array<{ __typename?: 'MemberModel', accountId: string, email: string, joinedAt: any, role: string }> };

export type CreateOrganizationMutationVariables = Exact<{
  createOrganizationData: CreateOrganizationInput;
}>;


export type CreateOrganizationMutation = { __typename?: 'Mutation', createOrganization: { __typename?: 'OrganizationModel', id: string, name: string, description?: string | null, createdAt: any } };

export type UpdateOrganizationMutationVariables = Exact<{
  updateOrganizationData: UpdateOrganizationInput;
}>;


export type UpdateOrganizationMutation = { __typename?: 'Mutation', updateOrganization: { __typename?: 'OrganizationModel', id: string, name: string, description?: string | null, createdAt: any } };

export type GetOrganizationQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetOrganizationQuery = { __typename?: 'Query', getOrganization: { __typename?: 'OrganizationModel', id: string, name: string, description?: string | null, createdAt: any } };

export type GetOrganizationsQueryVariables = Exact<{
  accountId: Scalars['ID']['input'];
}>;


export type GetOrganizationsQuery = { __typename?: 'Query', getOrganizations: Array<{ __typename?: 'OrganizationModel', id: string, name: string, description?: string | null, createdAt: any }> };

export type CreateTeamMutationVariables = Exact<{
  createTeamData: CreateTeamInput;
}>;


export type CreateTeamMutation = { __typename?: 'Mutation', createTeam: { __typename?: 'TeamModel', id: string, name: string, description?: string | null, organizationId: string, createdAt: any } };

export type DeleteTeamMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteTeamMutation = { __typename?: 'Mutation', deleteTeam: boolean };

export type UpdateTeamMutationVariables = Exact<{
  updateTeamData: UpdateTeamInput;
}>;


export type UpdateTeamMutation = { __typename?: 'Mutation', updateTeam: { __typename?: 'TeamModel', id: string, name: string, description?: string | null, organizationId: string, createdAt: any } };

export type GetTeamsByOrgIdQueryVariables = Exact<{
  organizationId: Scalars['ID']['input'];
}>;


export type GetTeamsByOrgIdQuery = { __typename?: 'Query', getTeamsByOrgId: Array<{ __typename?: 'TeamModel', id: string, name: string, description?: string | null, organizationId: string, createdAt: any, members?: Array<{ __typename?: 'TeamMemberModel', accountId: string, joinedAt: any, role: string }> | null }> };

export type CreateContentMutationVariables = Exact<{
  createContentData: CreateContentInput;
}>;


export type CreateContentMutation = { __typename?: 'Mutation', createContent: { __typename?: 'ContentModel', id: string, versionId: string, raw: string } };

export type CreatePublicationEmojisOrderMutationVariables = Exact<{
  createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput;
}>;


export type CreatePublicationEmojisOrderMutation = { __typename?: 'Mutation', createPublicationEmojisOrder: { __typename?: 'PublicationActionOrderModel', id: string, count: number } };

export type CreatePublicationEmojisOrderExecutionMutationVariables = Exact<{
  createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput;
}>;


export type CreatePublicationEmojisOrderExecutionMutation = { __typename?: 'Mutation', createPublicationEmojisOrderExecution: { __typename?: 'PublicationActionOrderExecutionModel', id: string } };

export type CreatePublicationJoinsOrderMutationVariables = Exact<{
  createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput;
}>;


export type CreatePublicationJoinsOrderMutation = { __typename?: 'Mutation', createPublicationJoinsOrder: { __typename?: 'PublicationActionOrderModel', id: string, count: number } };

export type CreatePublicationJoinsOrderExecutionMutationVariables = Exact<{
  createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput;
}>;


export type CreatePublicationJoinsOrderExecutionMutation = { __typename?: 'Mutation', createPublicationJoinsOrderExecution: { __typename?: 'PublicationActionOrderExecutionModel', id: string } };

export type CreatePublicationViewsOrderMutationVariables = Exact<{
  createPublicationViewsOrderData: CreatePublicationViewsOrderInput;
}>;


export type CreatePublicationViewsOrderMutation = { __typename?: 'Mutation', createPublicationViewsOrder: { __typename?: 'PublicationActionOrderModel', id: string, count: number } };

export type CreatePublicationViewsOrderExecutionMutationVariables = Exact<{
  createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput;
}>;


export type CreatePublicationViewsOrderExecutionMutation = { __typename?: 'Mutation', createPublicationViewsOrderExecution: { __typename?: 'PublicationActionOrderExecutionModel', id: string } };

export type GetPublicationEmojisOrderByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationEmojisOrderByIdQuery = { __typename?: 'Query', getPublicationEmojisOrderById: { __typename?: 'PublicationActionOrderModel', id: string, count: number, publication?: { __typename?: 'PublicationModel', id: string } | null, executions?: { __typename?: 'PublicationActionOrderExecutionModel', id: string, status?: string | null } | null } };

export type GetPublicationEmojisOrderExecutionByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationEmojisOrderExecutionByIdQuery = { __typename?: 'Query', getPublicationEmojisOrderExecutionById: { __typename?: 'PublicationActionOrderExecutionModel', id: string, telegramAppId: string, order?: { __typename?: 'PublicationActionOrderModel', id: string } | null } };

export type GetPublicationEmojisOrderExecutionsByTelegramAppIdQueryVariables = Exact<{
  telegramAppId: Scalars['String']['input'];
}>;


export type GetPublicationEmojisOrderExecutionsByTelegramAppIdQuery = { __typename?: 'Query', getPublicationEmojisOrderExecutionsByTelegramAppId: Array<{ __typename?: 'PublicationActionOrderExecutionModel', id: string, telegramAppId: string, order?: { __typename?: 'PublicationActionOrderModel', id: string } | null }> };

export type GetPublicationJoinsOrderByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationJoinsOrderByIdQuery = { __typename?: 'Query', getPublicationJoinsOrderById: { __typename?: 'PublicationActionOrderModel', id: string, count: number, publication?: { __typename?: 'PublicationModel', id: string } | null } };

export type GetPublicationJoinsOrderExecutionByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationJoinsOrderExecutionByIdQuery = { __typename?: 'Query', getPublicationJoinsOrderExecutionById: { __typename?: 'PublicationActionOrderExecutionModel', id: string, telegramAppId: string, order?: { __typename?: 'PublicationActionOrderModel', id: string } | null } };

export type GetPublicationViewsOrderByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationViewsOrderByIdQuery = { __typename?: 'Query', getPublicationViewsOrderById: { __typename?: 'PublicationActionOrderModel', id: string, count: number, publication?: { __typename?: 'PublicationModel', id: string } | null } };

export type GetPublicationViewsOrderExecutionByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationViewsOrderExecutionByIdQuery = { __typename?: 'Query', getPublicationViewsOrderExecutionById: { __typename?: 'PublicationActionOrderExecutionModel', id: string, telegramAppId: string, order?: { __typename?: 'PublicationActionOrderModel', id: string } | null } };

export type CreatePlanMutationVariables = Exact<{
  createPlanData: CreatePlanInput;
}>;


export type CreatePlanMutation = { __typename?: 'Mutation', createPlan: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, channel?: { __typename?: 'TelegramChannelModel', id: string } | null } };

export type DeletePlanByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeletePlanByIdMutation = { __typename?: 'Mutation', deletePlanById: { __typename?: 'PlanModel', id: string } };

export type UpdatePlanByIdMutationVariables = Exact<{
  updatePlanData: UpdatePlanInput;
}>;


export type UpdatePlanByIdMutation = { __typename?: 'Mutation', updatePlanById: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, channel?: { __typename?: 'TelegramChannelModel', id: string } | null } };

export type GetPlanByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPlanByIdQuery = { __typename?: 'Query', getPlanById: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, totalPublicationsCount: number, archivedPublicationsCount: number, createdPublicationsCount: number, plannedPublicationsCount: number, publishedPublicationsCount: number, channel?: { __typename?: 'TelegramChannelModel', id: string, app: { __typename?: 'TelegramAppModel', id: string } } | null } };

export type GetPlansByChannelIdQueryVariables = Exact<{
  channelId: Scalars['String']['input'];
}>;


export type GetPlansByChannelIdQuery = { __typename?: 'Query', getPlansByChannelId: Array<{ __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, totalPublicationsCount: number, archivedPublicationsCount: number, createdPublicationsCount: number, plannedPublicationsCount: number, publishedPublicationsCount: number, channel?: { __typename?: 'TelegramChannelModel', app: { __typename?: 'TelegramAppModel', id: string } } | null }> };

export type CreatePublicationMutationVariables = Exact<{
  createPublicationData: CreatePublicationInput;
}>;


export type CreatePublicationMutation = { __typename?: 'Mutation', createPublication: { __typename?: 'PublicationModel', id: string } };

export type DeletePublicationByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeletePublicationByIdMutation = { __typename?: 'Mutation', deletePublicationById: { __typename?: 'DeletePublicationOutput', id: string } };

export type PublishPublicationByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type PublishPublicationByIdMutation = { __typename?: 'Mutation', publishPublicationById: { __typename?: 'PublicationModel', id: string } };

export type UpdatePublicationByIdMutationVariables = Exact<{
  updatePublicationData: UpdatePublicationInput;
}>;


export type UpdatePublicationByIdMutation = { __typename?: 'Mutation', updatePublicationById: { __typename?: 'PublicationModel', id: string } };

export type GetPublicationByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPublicationByIdQuery = { __typename?: 'Query', getPublicationById: { __typename?: 'PublicationModel', id: string, postId?: string | null, status: string, startDate?: any | null, endDate?: any | null, content?: { __typename?: 'ContentModel', id: string, versionId: string, raw: string } | null, plan: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null }, channel?: { __typename?: 'TelegramChannelModel', id: string, username: string } | null, orders?: Array<{ __typename?: 'PublicationActionOrderModel', id: string, count: number, completed?: boolean | null, totalExecutionsCount?: number | null, archivedExecutionsCount?: number | null, createdExecutionsCount?: number | null, processedExecutionsCount?: number | null, completedExecutionsCount?: number | null, canceledExecutionsCount?: number | null, status?: string | null }> | null } };

export type GetPublicationsByPlanIdQueryVariables = Exact<{
  planId: Scalars['String']['input'];
  offset?: InputMaybe<Scalars['Float']['input']>;
  limit?: InputMaybe<Scalars['Float']['input']>;
}>;


export type GetPublicationsByPlanIdQuery = { __typename?: 'Query', getPublicationsByPlanId: Array<{ __typename?: 'PublicationModel', id: string, postId?: string | null, status: string, startDate?: any | null, endDate?: any | null, content?: { __typename?: 'ContentModel', id: string } | null, plan: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null }, channel?: { __typename?: 'TelegramChannelModel', id: string, username: string } | null }> };

export type PresignedGetObjectQueryVariables = Exact<{
  presignedGetObject: PresignedGetObjectInput;
}>;


export type PresignedGetObjectQuery = { __typename?: 'Query', presignedGetObject: { __typename?: 'PresignedUrl', url: string } };

export type PresignedPutObjectQueryVariables = Exact<{
  presignedPutObject: PresignedPutObjectInput;
}>;


export type PresignedPutObjectQuery = { __typename?: 'Query', presignedPutObject: { __typename?: 'PresignedUrl', url: string } };

export type GetPaymentCurrenciesQueryVariables = Exact<{
  getPaymentCurrenciesData: GetPaymentCurrenciesInput;
}>;


export type GetPaymentCurrenciesQuery = { __typename?: 'Query', getPaymentCurrencies: Array<{ __typename?: 'PaymentCurrencyModel', id: string, name: string, symbol: string }> };

export type CreatePaymentEvmInvoiceMutationVariables = Exact<{
  createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput;
}>;


export type CreatePaymentEvmInvoiceMutation = { __typename?: 'Mutation', createPaymentEvmInvoice: { __typename?: 'PaymentEvmInvoiceModel', id: string } };

export type GetPaymentEvmInvoiceByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetPaymentEvmInvoiceByIdQuery = { __typename?: 'Query', getPaymentEvmInvoiceById: { __typename?: 'PaymentEvmInvoiceModel', id: string, account: string, chainId: string, createdDate?: any | null, updatedDate?: any | null, startDate?: any | null, endDate?: any | null, amount: { __typename?: 'PaymentAmountModel', id: string, value: number, currency: { __typename?: 'PaymentCurrencyModel', id: string, name: string, symbol: string } } } };

export type GetPaymentEvmInvoicesByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetPaymentEvmInvoicesByAccountQuery = { __typename?: 'Query', getPaymentEvmInvoicesByAccount: Array<{ __typename?: 'PaymentEvmInvoiceModel', id: string, account: string, chainId: string, createdDate?: any | null, updatedDate?: any | null, startDate?: any | null, endDate?: any | null, amount: { __typename?: 'PaymentAmountModel', id: string, value: number, currency: { __typename?: 'PaymentCurrencyModel', id: string, name: string, symbol: string } } }> };

export type GetBalanceByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetBalanceByAccountQuery = { __typename?: 'Query', getBalanceByAccount: { __typename?: 'BalanceModel', balance: number } };

export type CreateTelegramAppMutationVariables = Exact<{
  createTelegramAppData: CreateTelegramAppInput;
}>;


export type CreateTelegramAppMutation = { __typename?: 'Mutation', createTelegramApp: { __typename?: 'TelegramAppModel', id: string } };

export type DeactivateByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeactivateByIdMutation = { __typename?: 'Mutation', deactivateById: { __typename?: 'DeactivateByIdOutput', active: boolean } };

export type DeleteTelegramAppByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteTelegramAppByIdMutation = { __typename?: 'Mutation', deleteTelegramAppById: { __typename?: 'DeleteTelegramAppByIdOutput', id: string } };

export type SendCodeByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type SendCodeByIdMutation = { __typename?: 'Mutation', sendCodeById: { __typename?: 'SendCodeByIdOutput', sent: boolean } };

export type VerifyCodeByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
  code: Scalars['String']['input'];
}>;


export type VerifyCodeByIdMutation = { __typename?: 'Mutation', verifyCodeById: { __typename?: 'VerifyCodeByIdOutput', verified: boolean } };

export type GetAdminedPublicChannelsByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetAdminedPublicChannelsByIdQuery = { __typename?: 'Query', getAdminedPublicChannelsById: Array<{ __typename?: 'AdminedPublicChannelModel', title: string, participantsCount: number, username: string, accessHash: string, creator: boolean, channelId: string, date: string }> };

export type GetTelegramAppByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetTelegramAppByIdQuery = { __typename?: 'Query', getTelegramAppById: { __typename?: 'TelegramAppModel', id: string, apiId: string, apiHash: string, account: string, active: boolean, phone: string } };

export type GetTelegramAppsByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramAppsByAccountQuery = { __typename?: 'Query', getTelegramAppsByAccount: Array<{ __typename?: 'TelegramAppModel', id: string, apiId: string, apiHash: string, phone: string, active: boolean }> };

export type GetTelegramAppsCountByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramAppsCountByAccountQuery = { __typename?: 'Query', getTelegramAppsCountByAccount: { __typename?: 'GetTelegramAppsCountByAccountOutput', count: number } };

export type CreateTelegramChannelsMutationVariables = Exact<{
  createTelegramChannelsData: CreateTelegramChannelsInput;
}>;


export type CreateTelegramChannelsMutation = { __typename?: 'Mutation', createTelegramChannels: { __typename?: 'CreateTelegramChannelsOutput', channels: Array<{ __typename?: 'CreateTelegramChannelByIdOutput', id: string, username: string }> } };

export type DeleteTelegramChannelByIdMutationVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type DeleteTelegramChannelByIdMutation = { __typename?: 'Mutation', deleteTelegramChannelById: { __typename?: 'TelegramChannelModel', id: string } };

export type UpdateTelegramChannelByIdMutationVariables = Exact<{
  updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
}>;


export type UpdateTelegramChannelByIdMutation = { __typename?: 'Mutation', updateTelegramChannelById: { __typename?: 'TelegramChannelModel', id: string, username: string } };

export type GetTelegramChannelByIdQueryVariables = Exact<{
  id: Scalars['ID']['input'];
}>;


export type GetTelegramChannelByIdQuery = { __typename?: 'Query', getTelegramChannelById: { __typename?: 'TelegramChannelModel', id: string, accessHash: string, account: string, channelId: string, selected: boolean, username: string, info?: { __typename?: 'TelegramChannelInfoModel', blocked: boolean, hiddenPrehistory: boolean, antispam: boolean, participantsHidden: boolean, about: string, participantsCount: number, adminsCount: number, kickedCount: number, bannedCount: number, onlineCount?: number | null, unreadCount: number, pinnedMsgId?: number | null, linkedChatId?: number | null } | null, history?: Array<{ __typename?: 'MessagesHistoryModel', id: number, type: string, text: string, reactions?: Array<{ __typename?: 'ReactionFromMessageModel', count: number, reactionEmoji?: { __typename?: 'ReactionEmojiModel', type: string, emoji?: string | null } | null }> | null }> | null } };

export type GetTelegramChannelsByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramChannelsByAccountQuery = { __typename?: 'Query', getTelegramChannelsByAccount: Array<{ __typename?: 'TelegramChannelModel', id: string, accessHash: string, account: string, channelId: string, selected: boolean, username: string, app: { __typename?: 'TelegramAppModel', id: string, phone: string } }> };

export type GetTelegramChannelsCountByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramChannelsCountByAccountQuery = { __typename?: 'Query', getTelegramChannelsCountByAccount: { __typename?: 'GetTelegramChannelsCountByAccountOutput', count: number } };


export const CreateRoleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createRole"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createRoleData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateRoleInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createRole"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createRoleData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createRoleData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"permissions"}}]}}]}}]} as unknown as DocumentNode<CreateRoleMutation, CreateRoleMutationVariables>;
export const UpdateRoleDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateRole"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updateRoleData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateRoleInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateRole"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updateRoleData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updateRoleData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"permissions"}}]}}]}}]} as unknown as DocumentNode<UpdateRoleMutation, UpdateRoleMutationVariables>;
export const ListRolesByOrgIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"listRolesByOrgId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"listRolesByOrgId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"permissions"}}]}}]}}]} as unknown as DocumentNode<ListRolesByOrgIdQuery, ListRolesByOrgIdQueryVariables>;
export const AcceptInvitationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"acceptInvitation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"acceptInvitation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"token"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token"}}}]}]}}]} as unknown as DocumentNode<AcceptInvitationMutation, AcceptInvitationMutationVariables>;
export const CreateInvitationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createInvitation"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createInvitationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateInvitationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createInvitation"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createInvitationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createInvitationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<CreateInvitationMutation, CreateInvitationMutationVariables>;
export const GetInvitationByTokenDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getInvitationByToken"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"token"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getInvitationByToken"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"token"},"value":{"kind":"Variable","name":{"kind":"Name","value":"token"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<GetInvitationByTokenQuery, GetInvitationByTokenQueryVariables>;
export const ListInvitationsByOrgIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"listInvitationsByOrgId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"listInvitationsByOrgId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"role"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"expiresAt"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<ListInvitationsByOrgIdQuery, ListInvitationsByOrgIdQueryVariables>;
export const DeleteMemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteMember"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteMember"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<DeleteMemberMutation, DeleteMemberMutationVariables>;
export const UpdateMemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateMember"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateMember"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"roleId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"roleId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountId"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]} as unknown as DocumentNode<UpdateMemberMutation, UpdateMemberMutationVariables>;
export const GetMemberDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getMember"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getMember"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountId"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]} as unknown as DocumentNode<GetMemberQuery, GetMemberQueryVariables>;
export const ListMembersByOrgIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"listMembersByOrgId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"listMembersByOrgId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountId"}},{"kind":"Field","name":{"kind":"Name","value":"email"}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]} as unknown as DocumentNode<ListMembersByOrgIdQuery, ListMembersByOrgIdQueryVariables>;
export const CreateOrganizationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createOrganization"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createOrganizationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateOrganizationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createOrganization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createOrganizationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createOrganizationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<CreateOrganizationMutation, CreateOrganizationMutationVariables>;
export const UpdateOrganizationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateOrganization"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updateOrganizationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateOrganizationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateOrganization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updateOrganizationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updateOrganizationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<UpdateOrganizationMutation, UpdateOrganizationMutationVariables>;
export const GetOrganizationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getOrganization"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getOrganization"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<GetOrganizationQuery, GetOrganizationQueryVariables>;
export const GetOrganizationsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getOrganizations"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getOrganizations"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"accountId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"accountId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<GetOrganizationsQuery, GetOrganizationsQueryVariables>;
export const CreateTeamDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createTeam"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createTeamData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateTeamInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createTeam"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createTeamData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createTeamData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<CreateTeamMutation, CreateTeamMutationVariables>;
export const DeleteTeamDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteTeam"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteTeam"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}]}]}}]} as unknown as DocumentNode<DeleteTeamMutation, DeleteTeamMutationVariables>;
export const UpdateTeamDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateTeam"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updateTeamData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateTeamInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateTeam"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updateTeamData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updateTeamData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}}]}}]}}]} as unknown as DocumentNode<UpdateTeamMutation, UpdateTeamMutationVariables>;
export const GetTeamsByOrgIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTeamsByOrgId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTeamsByOrgId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"organizationId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"organizationId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"description"}},{"kind":"Field","name":{"kind":"Name","value":"organizationId"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"members"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"accountId"}},{"kind":"Field","name":{"kind":"Name","value":"joinedAt"}},{"kind":"Field","name":{"kind":"Name","value":"role"}}]}}]}}]}}]} as unknown as DocumentNode<GetTeamsByOrgIdQuery, GetTeamsByOrgIdQueryVariables>;
export const CreateContentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createContent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createContentData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateContentInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createContent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createContentData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createContentData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"versionId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}}]}}]}}]} as unknown as DocumentNode<CreateContentMutation, CreateContentMutationVariables>;
export const CreatePublicationEmojisOrderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationEmojisOrder"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationEmojisOrderData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationEmojisOrderInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationEmojisOrder"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationEmojisOrderData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationEmojisOrderData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationEmojisOrderMutation, CreatePublicationEmojisOrderMutationVariables>;
export const CreatePublicationEmojisOrderExecutionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationEmojisOrderExecution"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationEmojisOrderExecutionData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationEmojisOrderExecutionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationEmojisOrderExecution"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationEmojisOrderExecutionData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationEmojisOrderExecutionData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationEmojisOrderExecutionMutation, CreatePublicationEmojisOrderExecutionMutationVariables>;
export const CreatePublicationJoinsOrderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationJoinsOrder"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationJoinsOrderData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationJoinsOrderInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationJoinsOrder"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationJoinsOrderData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationJoinsOrderData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationJoinsOrderMutation, CreatePublicationJoinsOrderMutationVariables>;
export const CreatePublicationJoinsOrderExecutionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationJoinsOrderExecution"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationJoinsOrderExecutionData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationJoinsOrderExecutionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationJoinsOrderExecution"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationJoinsOrderExecutionData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationJoinsOrderExecutionData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationJoinsOrderExecutionMutation, CreatePublicationJoinsOrderExecutionMutationVariables>;
export const CreatePublicationViewsOrderDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationViewsOrder"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationViewsOrderData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationViewsOrderInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationViewsOrder"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationViewsOrderData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationViewsOrderData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationViewsOrderMutation, CreatePublicationViewsOrderMutationVariables>;
export const CreatePublicationViewsOrderExecutionDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublicationViewsOrderExecution"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationViewsOrderExecutionData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationViewsOrderExecutionInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublicationViewsOrderExecution"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationViewsOrderExecutionData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationViewsOrderExecutionData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationViewsOrderExecutionMutation, CreatePublicationViewsOrderExecutionMutationVariables>;
export const GetPublicationEmojisOrderByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationEmojisOrderById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationEmojisOrderById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"publication"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"executions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationEmojisOrderByIdQuery, GetPublicationEmojisOrderByIdQueryVariables>;
export const GetPublicationEmojisOrderExecutionByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationEmojisOrderExecutionById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationEmojisOrderExecutionById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"telegramAppId"}},{"kind":"Field","name":{"kind":"Name","value":"order"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationEmojisOrderExecutionByIdQuery, GetPublicationEmojisOrderExecutionByIdQueryVariables>;
export const GetPublicationEmojisOrderExecutionsByTelegramAppIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationEmojisOrderExecutionsByTelegramAppId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"telegramAppId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationEmojisOrderExecutionsByTelegramAppId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"telegramAppId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"telegramAppId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"telegramAppId"}},{"kind":"Field","name":{"kind":"Name","value":"order"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationEmojisOrderExecutionsByTelegramAppIdQuery, GetPublicationEmojisOrderExecutionsByTelegramAppIdQueryVariables>;
export const GetPublicationJoinsOrderByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationJoinsOrderById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationJoinsOrderById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"publication"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<GetPublicationJoinsOrderByIdQuery, GetPublicationJoinsOrderByIdQueryVariables>;
export const GetPublicationJoinsOrderExecutionByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationJoinsOrderExecutionById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationJoinsOrderExecutionById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"telegramAppId"}},{"kind":"Field","name":{"kind":"Name","value":"order"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationJoinsOrderExecutionByIdQuery, GetPublicationJoinsOrderExecutionByIdQueryVariables>;
export const GetPublicationViewsOrderByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationViewsOrderById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationViewsOrderById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"publication"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<GetPublicationViewsOrderByIdQuery, GetPublicationViewsOrderByIdQueryVariables>;
export const GetPublicationViewsOrderExecutionByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationViewsOrderExecutionById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationViewsOrderExecutionById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"telegramAppId"}},{"kind":"Field","name":{"kind":"Name","value":"order"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationViewsOrderExecutionByIdQuery, GetPublicationViewsOrderExecutionByIdQueryVariables>;
export const CreatePlanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPlan"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPlanData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePlanInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPlan"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPlanData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPlanData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<CreatePlanMutation, CreatePlanMutationVariables>;
export const DeletePlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deletePlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deletePlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeletePlanByIdMutation, DeletePlanByIdMutationVariables>;
export const UpdatePlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updatePlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updatePlanData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdatePlanInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updatePlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updatePlanData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updatePlanData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<UpdatePlanByIdMutation, UpdatePlanByIdMutationVariables>;
export const GetPlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"totalPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"archivedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"createdPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"plannedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"publishedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPlanByIdQuery, GetPlanByIdQueryVariables>;
export const GetPlansByChannelIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPlansByChannelId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"channelId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPlansByChannelId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"channelId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"channelId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"totalPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"archivedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"createdPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"plannedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"publishedPublicationsCount"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPlansByChannelIdQuery, GetPlansByChannelIdQueryVariables>;
export const CreatePublicationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublication"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublication"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationMutation, CreatePublicationMutationVariables>;
export const DeletePublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deletePublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deletePublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeletePublicationByIdMutation, DeletePublicationByIdMutationVariables>;
export const PublishPublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"publishPublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publishPublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<PublishPublicationByIdMutation, PublishPublicationByIdMutationVariables>;
export const UpdatePublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updatePublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updatePublicationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdatePublicationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updatePublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updatePublicationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updatePublicationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<UpdatePublicationByIdMutation, UpdatePublicationByIdMutationVariables>;
export const GetPublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"content"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"versionId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}}]}},{"kind":"Field","name":{"kind":"Name","value":"postId"}},{"kind":"Field","name":{"kind":"Name","value":"plan"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"orders"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"completed"}},{"kind":"Field","name":{"kind":"Name","value":"totalExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"archivedExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"createdExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"processedExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"completedExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"canceledExecutionsCount"}},{"kind":"Field","name":{"kind":"Name","value":"status"}}]}}]}}]}}]} as unknown as DocumentNode<GetPublicationByIdQuery, GetPublicationByIdQueryVariables>;
export const GetPublicationsByPlanIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationsByPlanId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"planId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Float"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationsByPlanId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"planId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"planId"}}},{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"content"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"postId"}},{"kind":"Field","name":{"kind":"Name","value":"plan"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<GetPublicationsByPlanIdQuery, GetPublicationsByPlanIdQueryVariables>;
export const PresignedGetObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedGetObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedGetObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedGetObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedGetObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedGetObjectQuery, PresignedGetObjectQueryVariables>;
export const PresignedPutObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedPutObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedPutObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedPutObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedPutObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedPutObjectQuery, PresignedPutObjectQueryVariables>;
export const GetPaymentCurrenciesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPaymentCurrencies"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"getPaymentCurrenciesData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"GetPaymentCurrenciesInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPaymentCurrencies"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"getPaymentCurrenciesData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"getPaymentCurrenciesData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"symbol"}}]}}]}}]} as unknown as DocumentNode<GetPaymentCurrenciesQuery, GetPaymentCurrenciesQueryVariables>;
export const CreatePaymentEvmInvoiceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPaymentEvmInvoice"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPaymentEvmInvoiceData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePaymentEvmInvoiceInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPaymentEvmInvoice"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPaymentEvmInvoiceData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPaymentEvmInvoiceData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePaymentEvmInvoiceMutation, CreatePaymentEvmInvoiceMutationVariables>;
export const GetPaymentEvmInvoiceByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPaymentEvmInvoiceById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPaymentEvmInvoiceById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"chainId"}},{"kind":"Field","name":{"kind":"Name","value":"createdDate"}},{"kind":"Field","name":{"kind":"Name","value":"updatedDate"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"amount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"currency"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"symbol"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPaymentEvmInvoiceByIdQuery, GetPaymentEvmInvoiceByIdQueryVariables>;
export const GetPaymentEvmInvoicesByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPaymentEvmInvoicesByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPaymentEvmInvoicesByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"chainId"}},{"kind":"Field","name":{"kind":"Name","value":"createdDate"}},{"kind":"Field","name":{"kind":"Name","value":"updatedDate"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"amount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"value"}},{"kind":"Field","name":{"kind":"Name","value":"currency"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"symbol"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPaymentEvmInvoicesByAccountQuery, GetPaymentEvmInvoicesByAccountQueryVariables>;
export const GetBalanceByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getBalanceByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getBalanceByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"balance"}}]}}]}}]} as unknown as DocumentNode<GetBalanceByAccountQuery, GetBalanceByAccountQueryVariables>;
export const CreateTelegramAppDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createTelegramApp"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramAppData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateTelegramAppInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createTelegramApp"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createTelegramAppData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramAppData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreateTelegramAppMutation, CreateTelegramAppMutationVariables>;
export const DeactivateByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deactivateById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deactivateById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<DeactivateByIdMutation, DeactivateByIdMutationVariables>;
export const DeleteTelegramAppByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteTelegramAppById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteTelegramAppById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeleteTelegramAppByIdMutation, DeleteTelegramAppByIdMutationVariables>;
export const SendCodeByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"sendCodeById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sendCodeById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"sent"}}]}}]}}]} as unknown as DocumentNode<SendCodeByIdMutation, SendCodeByIdMutationVariables>;
export const VerifyCodeByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"verifyCodeById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"code"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verifyCodeById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}},{"kind":"Argument","name":{"kind":"Name","value":"code"},"value":{"kind":"Variable","name":{"kind":"Name","value":"code"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"verified"}}]}}]}}]} as unknown as DocumentNode<VerifyCodeByIdMutation, VerifyCodeByIdMutationVariables>;
export const GetAdminedPublicChannelsByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getAdminedPublicChannelsById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getAdminedPublicChannelsById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"title"}},{"kind":"Field","name":{"kind":"Name","value":"participantsCount"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"creator"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"date"}}]}}]}}]} as unknown as DocumentNode<GetAdminedPublicChannelsByIdQuery, GetAdminedPublicChannelsByIdQueryVariables>;
export const GetTelegramAppByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramAppById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramAppById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"apiId"}},{"kind":"Field","name":{"kind":"Name","value":"apiHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"phone"}}]}}]}}]} as unknown as DocumentNode<GetTelegramAppByIdQuery, GetTelegramAppByIdQueryVariables>;
export const GetTelegramAppsByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramAppsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramAppsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"apiId"}},{"kind":"Field","name":{"kind":"Name","value":"apiHash"}},{"kind":"Field","name":{"kind":"Name","value":"phone"}},{"kind":"Field","name":{"kind":"Name","value":"active"}}]}}]}}]} as unknown as DocumentNode<GetTelegramAppsByAccountQuery, GetTelegramAppsByAccountQueryVariables>;
export const GetTelegramAppsCountByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramAppsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramAppsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<GetTelegramAppsCountByAccountQuery, GetTelegramAppsCountByAccountQueryVariables>;
export const CreateTelegramChannelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createTelegramChannels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramChannelsData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateTelegramChannelsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createTelegramChannels"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createTelegramChannelsData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramChannelsData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"channels"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]}}]} as unknown as DocumentNode<CreateTelegramChannelsMutation, CreateTelegramChannelsMutationVariables>;
export const DeleteTelegramChannelByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deleteTelegramChannelById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deleteTelegramChannelById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeleteTelegramChannelByIdMutation, DeleteTelegramChannelByIdMutationVariables>;
export const UpdateTelegramChannelByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updateTelegramChannelById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updateTelegramChannelByIdData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdateTelegramChannelByIdInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updateTelegramChannelById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updateTelegramChannelByIdData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updateTelegramChannelByIdData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<UpdateTelegramChannelByIdMutation, UpdateTelegramChannelByIdMutationVariables>;
export const GetTelegramChannelByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"blocked"}},{"kind":"Field","name":{"kind":"Name","value":"hiddenPrehistory"}},{"kind":"Field","name":{"kind":"Name","value":"antispam"}},{"kind":"Field","name":{"kind":"Name","value":"participantsHidden"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"participantsCount"}},{"kind":"Field","name":{"kind":"Name","value":"adminsCount"}},{"kind":"Field","name":{"kind":"Name","value":"kickedCount"}},{"kind":"Field","name":{"kind":"Name","value":"bannedCount"}},{"kind":"Field","name":{"kind":"Name","value":"onlineCount"}},{"kind":"Field","name":{"kind":"Name","value":"unreadCount"}},{"kind":"Field","name":{"kind":"Name","value":"pinnedMsgId"}},{"kind":"Field","name":{"kind":"Name","value":"linkedChatId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"history"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"reactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"reactionEmoji"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"emoji"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelByIdQuery, GetTelegramChannelByIdQueryVariables>;
export const GetTelegramChannelsByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"phone"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelsByAccountQuery, GetTelegramChannelsByAccountQueryVariables>;
export const GetTelegramChannelsCountByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelsCountByAccountQuery, GetTelegramChannelsCountByAccountQueryVariables>;