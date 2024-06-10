/* eslint-disable */
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = {
  [_ in K]?: never;
};
export type Incremental<T> =
  | T
  | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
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
  createTelegramChannels: Array<TelegramChannelModel>;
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

export type Query = {
  __typename?: 'Query';
  getTelegramAppById: Array<TelegramAppModel>;
  getTelegramAppsByAccount: Array<TelegramAppModel>;
  getTelegramChannelById: Array<TelegramChannelModel>;
  getTelegramChannelsByAccount: Array<TelegramChannelModel>;
};

export type QueryGetTelegramAppByIdArgs = {
  id: Scalars['String']['input'];
};

export type QueryGetTelegramChannelByIdArgs = {
  id: Scalars['String']['input'];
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

export type GetTelegramAppByIdQueryVariables = Exact<{
  id: Scalars['String']['input'];
}>;

export type GetTelegramAppByIdQuery = {
  __typename?: 'Query';
  getTelegramAppById: Array<{
    __typename?: 'TelegramAppModel';
    id: number;
    apiId: number;
    apiHash: string;
    account: string;
    active: boolean;
    phone: string;
  }>;
};

export type GetTelegramChannelsByAccountQueryVariables = Exact<{ [key: string]: never }>;

export type GetTelegramChannelsByAccountQuery = {
  __typename?: 'Query';
  getTelegramChannelsByAccount: Array<{
    __typename?: 'TelegramChannelModel';
    id: number;
    active: boolean;
    accessHash: string;
    account: string;
    channelId: string;
    raw: string;
    selected: boolean;
    username: string;
  }>;
};

export const GetTelegramAppByIdDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'getTelegramAppById' },
      variableDefinitions: [
        {
          kind: 'VariableDefinition',
          variable: { kind: 'Variable', name: { kind: 'Name', value: 'id' } },
          type: {
            kind: 'NonNullType',
            type: { kind: 'NamedType', name: { kind: 'Name', value: 'String' } }
          }
        }
      ],
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'getTelegramAppById' },
            arguments: [
              {
                kind: 'Argument',
                name: { kind: 'Name', value: 'id' },
                value: { kind: 'Variable', name: { kind: 'Name', value: 'id' } }
              }
            ],
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apiId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'apiHash' } },
                { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                { kind: 'Field', name: { kind: 'Name', value: 'active' } },
                { kind: 'Field', name: { kind: 'Name', value: 'phone' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<GetTelegramAppByIdQuery, GetTelegramAppByIdQueryVariables>;
export const GetTelegramChannelsByAccountDocument = {
  kind: 'Document',
  definitions: [
    {
      kind: 'OperationDefinition',
      operation: 'query',
      name: { kind: 'Name', value: 'getTelegramChannelsByAccount' },
      selectionSet: {
        kind: 'SelectionSet',
        selections: [
          {
            kind: 'Field',
            name: { kind: 'Name', value: 'getTelegramChannelsByAccount' },
            selectionSet: {
              kind: 'SelectionSet',
              selections: [
                { kind: 'Field', name: { kind: 'Name', value: 'id' } },
                { kind: 'Field', name: { kind: 'Name', value: 'active' } },
                { kind: 'Field', name: { kind: 'Name', value: 'accessHash' } },
                { kind: 'Field', name: { kind: 'Name', value: 'account' } },
                { kind: 'Field', name: { kind: 'Name', value: 'channelId' } },
                { kind: 'Field', name: { kind: 'Name', value: 'raw' } },
                { kind: 'Field', name: { kind: 'Name', value: 'selected' } },
                { kind: 'Field', name: { kind: 'Name', value: 'username' } }
              ]
            }
          }
        ]
      }
    }
  ]
} as unknown as DocumentNode<
  GetTelegramChannelsByAccountQuery,
  GetTelegramChannelsByAccountQueryVariables
>;
