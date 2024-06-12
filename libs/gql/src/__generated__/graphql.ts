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

export type CreateTelegramAppInput = {
  account: Scalars['String']['input'];
  apiHash: Scalars['String']['input'];
  apiId: Scalars['Int']['input'];
  name: Scalars['String']['input'];
  password: Scalars['String']['input'];
  phone: Scalars['String']['input'];
};

export type CreateTelegramChannelsInput = {
  account: Scalars['String']['input'];
  channels: Array<UpdateTelegramChannelByIdInput>;
};

export type Mutation = {
  __typename?: 'Mutation';
  createTelegramApp: TelegramAppModel;
  createTelegramChannels: TelegramChannelModel;
  updateTelegramChannelById: TelegramChannelModel;
};


export type MutationCreateTelegramAppArgs = {
  createTelegramAppData: CreateTelegramAppInput;
};


export type MutationCreateTelegramChannelsArgs = {
  createTelegramChannelsData: CreateTelegramChannelsInput;
};


export type MutationUpdateTelegramChannelByIdArgs = {
  updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput;
};

export type PlanModel = {
  __typename?: 'PlanModel';
  channel: Scalars['String']['output'];
  createdAt: Scalars['DateTime']['output'];
  endAt: Scalars['DateTime']['output'];
  id: Scalars['Int']['output'];
  name: Scalars['String']['output'];
  publications: Array<PublicationModel>;
  startAt: Scalars['DateTime']['output'];
  updatedAt: Scalars['DateTime']['output'];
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

export type PublicationModel = {
  __typename?: 'PublicationModel';
  createdAt: Scalars['DateTime']['output'];
  endAt: Scalars['DateTime']['output'];
  id: Scalars['Int']['output'];
  isDeleted: Scalars['Boolean']['output'];
  plan: PlanModel;
  startAt: Scalars['DateTime']['output'];
  status: Scalars['String']['output'];
  updatedAt: Scalars['DateTime']['output'];
};

export type Query = {
  __typename?: 'Query';
  getTelegramAppById: TelegramAppModel;
  getTelegramAppsByAccount: Array<TelegramAppModel>;
  getTelegramChannelById: TelegramChannelModel;
  getTelegramChannelsByAccount: Array<TelegramChannelModel>;
  presignedGetObject: PresignedUrl;
  presignedPutObject: PresignedUrl;
};


export type QueryGetTelegramAppByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryGetTelegramChannelByIdArgs = {
  id: Scalars['String']['input'];
};


export type QueryPresignedGetObjectArgs = {
  presignedGetObject: PresignedGetObjectInput;
};


export type QueryPresignedPutObjectArgs = {
  presignedPutObject: PresignedPutObjectInput;
};

export type TelegramAppModel = {
  __typename?: 'TelegramAppModel';
  account: Scalars['String']['output'];
  active: Scalars['Boolean']['output'];
  apiHash: Scalars['String']['output'];
  apiId: Scalars['Int']['output'];
  channels: Array<TelegramChannelModel>;
  id: Scalars['Int']['output'];
  password: Scalars['String']['output'];
  phone: Scalars['String']['output'];
  phoneCodeHash: Scalars['String']['output'];
  sessionString: Scalars['String']['output'];
};

export type TelegramChannelModel = {
  __typename?: 'TelegramChannelModel';
  accessHash: Scalars['String']['output'];
  account: Scalars['String']['output'];
  active: Scalars['Boolean']['output'];
  app: TelegramAppModel;
  channelId: Scalars['String']['output'];
  getTelegramChannelsByAppId: Array<TelegramChannelModel>;
  id: Scalars['Int']['output'];
  raw: Scalars['String']['output'];
  selected: Scalars['Boolean']['output'];
  username: Scalars['String']['output'];
};

export type UpdateTelegramChannelByIdInput = {
  accessHash: Scalars['String']['input'];
  account: Scalars['String']['input'];
  active: Scalars['Boolean']['input'];
  appId: Scalars['String']['input'];
  channelId: Scalars['String']['input'];
  id: Scalars['Int']['input'];
  raw: Scalars['String']['input'];
  selected: Scalars['Boolean']['input'];
  username: Scalars['String']['input'];
};

export type CreateTelegramAppMutationVariables = Exact<{
  createTelegramAppData: CreateTelegramAppInput;
}>;


export type CreateTelegramAppMutation = { __typename?: 'Mutation', createTelegramApp: { __typename?: 'TelegramAppModel', id: number } };

export type CreateTelegramChannelsMutationVariables = Exact<{
  createTelegramChannelsData: CreateTelegramChannelsInput;
}>;


export type CreateTelegramChannelsMutation = { __typename?: 'Mutation', createTelegramChannels: { __typename?: 'TelegramChannelModel', id: number, active: boolean, accessHash: string, account: string, channelId: string, raw: string, selected: boolean, username: string } };

export type GetTelegramAppByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;


export type GetTelegramAppByIdQuery = { __typename?: 'Query', getTelegramAppById: { __typename?: 'TelegramAppModel', id: number, apiId: number, apiHash: string, account: string, active: boolean, phone: string } };

export type GetTelegramAppsByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramAppsByAccountQuery = { __typename?: 'Query', getTelegramAppsByAccount: Array<{ __typename?: 'TelegramAppModel', id: number }> };

export type GetTelegramChannelByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;


export type GetTelegramChannelByIdQuery = { __typename?: 'Query', getTelegramChannelById: { __typename?: 'TelegramChannelModel', id: number, active: boolean, accessHash: string, account: string, channelId: string, raw: string, selected: boolean, username: string } };

export type GetTelegramChannelsByAccountQueryVariables = Exact<{ [key: string]: never; }>;


export type GetTelegramChannelsByAccountQuery = { __typename?: 'Query', getTelegramChannelsByAccount: Array<{ __typename?: 'TelegramChannelModel', id: number, active: boolean, accessHash: string, account: string, channelId: string, raw: string, selected: boolean, username: string }> };

export type PresignedGetObjectQueryVariables = Exact<{
  presignedGetObject: PresignedGetObjectInput;
}>;


export type PresignedGetObjectQuery = { __typename?: 'Query', presignedGetObject: { __typename?: 'PresignedUrl', url: string } };

export type PresignedPutObjectQueryVariables = Exact<{
  presignedPutObject: PresignedPutObjectInput;
}>;


export type PresignedPutObjectQuery = { __typename?: 'Query', presignedPutObject: { __typename?: 'PresignedUrl', url: string } };


export const CreateTelegramAppDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createTelegramApp"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramAppData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateTelegramAppInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createTelegramApp"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createTelegramAppData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramAppData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<CreateTelegramAppMutation, CreateTelegramAppMutationVariables>;
export const CreateTelegramChannelsDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"createTelegramChannels"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramChannelsData"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"CreateTelegramChannelsInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"createTelegramChannels"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"createTelegramChannelsData"},"value":{"kind":"Variable","name":{"kind":"Name","value":"createTelegramChannelsData"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<CreateTelegramChannelsMutation, CreateTelegramChannelsMutationVariables>;
export const GetTelegramAppByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramAppById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramAppById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"apiId"}},{"kind":"Field","name":{"kind":"Name","value":"apiHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"phone"}}]}}]}}]} as unknown as DocumentNode<GetTelegramAppByIdQuery, GetTelegramAppByIdQueryVariables>;
export const GetTelegramAppsByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramAppsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramAppsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}}]}}]}}]} as unknown as DocumentNode<GetTelegramAppsByAccountQuery, GetTelegramAppsByAccountQueryVariables>;
export const GetTelegramChannelByIdDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelById"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelById"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelByIdQuery, GetTelegramChannelByIdQueryVariables>;
export const GetTelegramChannelsByAccountDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"getTelegramChannelsByAccount"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"active"}},{"kind":"Field","name":{"kind":"Name","value":"accessHash"}},{"kind":"Field","name":{"kind":"Name","value":"account"}},{"kind":"Field","name":{"kind":"Name","value":"channelId"}},{"kind":"Field","name":{"kind":"Name","value":"raw"}},{"kind":"Field","name":{"kind":"Name","value":"selected"}},{"kind":"Field","name":{"kind":"Name","value":"username"}}]}}]}}]} as unknown as DocumentNode<GetTelegramChannelsByAccountQuery, GetTelegramChannelsByAccountQueryVariables>;
export const PresignedGetObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedGetObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedGetObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedGetObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedGetObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedGetObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedGetObjectQuery, PresignedGetObjectQueryVariables>;
export const PresignedPutObjectDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"presignedPutObject"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"PresignedPutObjectInput"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"presignedPutObject"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"presignedPutObject"},"value":{"kind":"Variable","name":{"kind":"Name","value":"presignedPutObject"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"url"}}]}}]}}]} as unknown as DocumentNode<PresignedPutObjectQuery, PresignedPutObjectQueryVariables>;