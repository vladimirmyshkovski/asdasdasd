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
  photo?: Maybe<AdminedPublicChannelPhotoModel>;
  title: Scalars['String']['output'];
  username: Scalars['String']['output'];
};

export type AdminedPublicChannelPhotoModel = {
  __typename?: 'AdminedPublicChannelPhotoModel';
  buffer: Scalars['String']['output'];
  id: Scalars['ID']['output'];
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

export type CreatePlanInput = {
  channelId: Scalars['String']['input'];
  endDate?: InputMaybe<Scalars['String']['input']>;
  name: Scalars['String']['input'];
  startDate?: InputMaybe<Scalars['String']['input']>;
};

export type CreatePublicationInput = {
  channelId: Scalars['String']['input'];
  contentId: Scalars['String']['input'];
  endDate?: InputMaybe<Scalars['String']['input']>;
  planId: Scalars['String']['input'];
  startDate?: InputMaybe<Scalars['String']['input']>;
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
  createPlan: PlanModel;
  createPublication: PublicationModel;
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
  updatePostByIdt: UpdatePostByIdOutput;
  updatePublicationById: PublicationModel;
  updateTelegramChannelById: TelegramChannelModel;
  verifyCodeById: VerifyCodeByIdOutput;
};


export type MutationCreateContentArgs = {
  createContentData: CreateContentInput;
};


export type MutationCreatePlanArgs = {
  createPlanData: CreatePlanInput;
};


export type MutationCreatePublicationArgs = {
  createPublicationData: CreatePublicationInput;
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


export type MutationUpdatePostByIdtArgs = {
  updatePostByIdData: UpdatePostByIdInput;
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
  value: Scalars['Float']['output'];
};

export type PaymentBillModel = {
  __typename?: 'PaymentBillModel';
  account: Scalars['String']['output'];
  amount: PaymentAmountModel;
  chainId: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  endAt: Scalars['DateTime']['output'];
  id: Scalars['ID']['output'];
  plan: PaymentPlanModel;
  startAt: Scalars['DateTime']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type PaymentCurrencyModel = {
  __typename?: 'PaymentCurrencyModel';
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
  symbol: Scalars['String']['output'];
};

export type PaymentPlanModel = {
  __typename?: 'PaymentPlanModel';
  bills: PaymentBillModel;
  id: Scalars['ID']['output'];
  name: Scalars['String']['output'];
};

export type PlanModel = {
  __typename?: 'PlanModel';
  channel?: Maybe<TelegramChannelModel>;
  channelId: Scalars['String']['output'];
  createdDate?: Maybe<Scalars['DateTime']['output']>;
  deletedDate?: Maybe<Scalars['DateTime']['output']>;
  endDate?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  isDeleted: Scalars['Boolean']['output'];
  name: Scalars['String']['output'];
  publications: Array<PublicationModel>;
  startDate?: Maybe<Scalars['DateTime']['output']>;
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
  channel?: Maybe<TelegramChannelModel>;
  channelId?: Maybe<Scalars['String']['output']>;
  content?: Maybe<ContentModel>;
  createdAt?: Maybe<Scalars['DateTime']['output']>;
  endAt?: Maybe<Scalars['DateTime']['output']>;
  endDate?: Maybe<Scalars['DateTime']['output']>;
  id: Scalars['ID']['output'];
  isDeleted: Scalars['Boolean']['output'];
  jobs: PublicationJobModel;
  plan: PlanModel;
  postId?: Maybe<Scalars['String']['output']>;
  startAt?: Maybe<Scalars['DateTime']['output']>;
  startDate?: Maybe<Scalars['DateTime']['output']>;
  status: Scalars['String']['output'];
  updatedAt?: Maybe<Scalars['DateTime']['output']>;
};

export type Query = {
  __typename?: 'Query';
  getAdminedPublicChannelsById: Array<AdminedPublicChannelModel>;
  getContentById: ContentModel;
  getPlanById: PlanModel;
  getPlansByAccount: Array<PlanModel>;
  getPlansByChannelId: Array<PlanModel>;
  getPublicationById: PublicationModel;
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


export type QueryGetPlanByIdArgs = {
  id: Scalars['ID']['input'];
};


export type QueryGetPlansByChannelIdArgs = {
  channelId: Scalars['String']['input'];
};


export type QueryGetPublicationByIdArgs = {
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

export type UpdatePostByIdInput = {
  appId: Scalars['String']['input'];
  newContent: Scalars['String']['input'];
  oldContent: Scalars['String']['input'];
  postId: Scalars['String']['input'];
};

export type UpdatePostByIdOutput = {
  __typename?: 'UpdatePostByIdOutput';
  postId: Scalars['String']['output'];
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


export type CreateContentMutation = { __typename?: 'Mutation', createContent: { __typename?: 'ContentModel', id: string, versionId: string, raw: string } };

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


export type GetPlanByIdQuery = { __typename?: 'Query', getPlanById: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, channel?: { __typename?: 'TelegramChannelModel', id: string, app: { __typename?: 'TelegramAppModel', id: string } } | null } };

export type GetPlansByChannelIdQueryVariables = Exact<{
  channelId: Scalars['String']['input'];
}>;


export type GetPlansByChannelIdQuery = { __typename?: 'Query', getPlansByChannelId: Array<{ __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null, channel?: { __typename?: 'TelegramChannelModel', app: { __typename?: 'TelegramAppModel', id: string } } | null }> };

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


export type GetPublicationByIdQuery = { __typename?: 'Query', getPublicationById: { __typename?: 'PublicationModel', id: string, postId?: string | null, status: string, startDate?: any | null, endDate?: any | null, content?: { __typename?: 'ContentModel', id: string, versionId: string, raw: string } | null, plan: { __typename?: 'PlanModel', id: string, name: string, startDate?: any | null, endDate?: any | null }, channel?: { __typename?: 'TelegramChannelModel', id: string, username: string } | null } };

export type GetPublicationsByPlanIdQueryVariables = Exact<{
  planId: Scalars['String']['input'];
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
  offset?: InputMaybe<Scalars['Int']['input']>;
  limit?: InputMaybe<Scalars['Int']['input']>;
}>;


export type GetTelegramChannelByIdQuery = { __typename?: 'Query', getTelegramChannelById: { __typename?: 'TelegramChannelModel', id: string, accessHash: string, account: string, channelId: string, selected: boolean, username: string, info?: { __typename?: 'TelegramChannelInfoModel', blocked: boolean, hiddenPrehistory: boolean, antispam: boolean, participantsHidden: boolean, about: string, participantsCount: number, adminsCount: number, kickedCount: number, bannedCount: number, onlineCount?: number | null, unreadCount: number, pinnedMsgId?: number | null, linkedChatId?: number | null } | null, history?: Array<{ __typename?: 'MessagesHistoryModel', id: number, type: string, text: string, reactions?: Array<{ __typename?: 'ReactionFromMessageModel', count: number, reactionEmoji?: { __typename?: 'ReactionEmojiModel', type: string, emoji?: string | null } | null }> | null }> | null } };

export type GetTelegramChannelsByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramChannelsByAccountQuery = { __typename?: 'Query', getTelegramChannelsByAccount: Array<{ __typename?: 'TelegramChannelModel', id: string, accessHash: string, account: string, channelId: string, selected: boolean, username: string, app: { __typename?: 'TelegramAppModel', id: string } }> };

export type GetTelegramChannelsCountByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramChannelsCountByAccountQuery = { __typename?: 'Query', getTelegramChannelsCountByAccount: { __typename?: 'GetTelegramChannelsCountByAccountOutput', count: number } };


export const CreateContentDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createContent"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createContentData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateContentInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createContent"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createContentData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createContentData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"versionId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}}]}}]}}]} as unknown as DocumentNode<CreateContentMutation, CreateContentMutationVariables>;
export const CreatePlanDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPlan"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPlanData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePlanInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPlan"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPlanData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPlanData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<CreatePlanMutation, CreatePlanMutationVariables>;
export const DeletePlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deletePlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deletePlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeletePlanByIdMutation, DeletePlanByIdMutationVariables>;
export const UpdatePlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updatePlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updatePlanData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdatePlanInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updatePlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updatePlanData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updatePlanData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<UpdatePlanByIdMutation, UpdatePlanByIdMutationVariables>;
export const GetPlanByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPlanById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPlanById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPlanByIdQuery, GetPlanByIdQueryVariables>;
export const GetPlansByChannelIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPlansByChannelId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"channelId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPlansByChannelId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"channelId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"channelId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetPlansByChannelIdQuery, GetPlansByChannelIdQueryVariables>;
export const CreatePublicationDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createPublication"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreatePublicationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createPublication"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createPublicationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createPublicationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreatePublicationMutation, CreatePublicationMutationVariables>;
export const DeletePublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"deletePublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"deletePublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<DeletePublicationByIdMutation, DeletePublicationByIdMutationVariables>;
export const PublishPublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"publishPublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"publishPublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<PublishPublicationByIdMutation, PublishPublicationByIdMutationVariables>;
export const UpdatePublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"updatePublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"updatePublicationData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"UpdatePublicationInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"updatePublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"updatePublicationData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"updatePublicationData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<UpdatePublicationByIdMutation, UpdatePublicationByIdMutationVariables>;
export const GetPublicationByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"content"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"versionId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}}]}},{"kind":"Field","name":{"kind":"Name","value":"postId"}},{"kind":"Field","name":{"kind":"Name","value":"plan"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<GetPublicationByIdQuery, GetPublicationByIdQueryVariables>;
export const GetPublicationsByPlanIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getPublicationsByPlanId"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"planId"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getPublicationsByPlanId"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"planId"},"value":{"kind":"Variable","name":{"kind":"Name","value":"planId"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"content"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"postId"}},{"kind":"Field","name":{"kind":"Name","value":"plan"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channel"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"startDate"}},{"kind":"Field","name":{"kind":"Name","value":"endDate"}}]}}]}}]} as unknown as DocumentNode<GetPublicationsByPlanIdQuery, GetPublicationsByPlanIdQueryVariables>;
export const PresignedGetObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedGetObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedGetObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedGetObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedGetObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedGetObjectQuery, PresignedGetObjectQueryVariables>;
export const PresignedPutObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedPutObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedPutObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedPutObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedPutObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedPutObjectQuery, PresignedPutObjectQueryVariables>;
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
export const GetTelegramChannelByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"offset"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}},{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"limit"}},"type":{"kind":"NamedType","name":{"kind":"Name","value":"Int"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}},{"kind":"Field","name":{"kind":"Name","value":"info"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"blocked"}},{"kind":"Field","name":{"kind":"Name","value":"hiddenPrehistory"}},{"kind":"Field","name":{"kind":"Name","value":"antispam"}},{"kind":"Field","name":{"kind":"Name","value":"participantsHidden"}},{"kind":"Field","name":{"kind":"Name","value":"about"}},{"kind":"Field","name":{"kind":"Name","value":"participantsCount"}},{"kind":"Field","name":{"kind":"Name","value":"adminsCount"}},{"kind":"Field","name":{"kind":"Name","value":"kickedCount"}},{"kind":"Field","name":{"kind":"Name","value":"bannedCount"}},{"kind":"Field","name":{"kind":"Name","value":"onlineCount"}},{"kind":"Field","name":{"kind":"Name","value":"unreadCount"}},{"kind":"Field","name":{"kind":"Name","value":"pinnedMsgId"}},{"kind":"Field","name":{"kind":"Name","value":"linkedChatId"}}]}},{"kind":"Field","name":{"kind":"Name","value":"history"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"offset"},"value":{"kind":"Variable","name":{"kind":"Name","value":"offset"}}},{"kind":"Argument","name":{"kind":"Name","value":"limit"},"value":{"kind":"Variable","name":{"kind":"Name","value":"limit"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"text"}},{"kind":"Field","name":{"kind":"Name","value":"reactions"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}},{"kind":"Field","name":{"kind":"Name","value":"reactionEmoji"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"type"}},{"kind":"Field","name":{"kind":"Name","value":"emoji"}}]}}]}}]}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelByIdQuery, GetTelegramChannelByIdQueryVariables>;
export const GetTelegramChannelsByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"app"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelsByAccountQuery, GetTelegramChannelsByAccountQueryVariables>;
export const GetTelegramChannelsCountByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelsCountByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"count"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelsCountByAccountQuery, GetTelegramChannelsCountByAccountQueryVariables>;