/* eslint-disable */
import type { GraphQLResolveInfo } from 'graphql';
import type { GraphQLClient, RequestOptions } from 'graphql-request';
import gql from 'graphql-tag';
export type Maybe<T> = T | null;
export type InputMaybe<T> = Maybe<T>;
export type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]?: Maybe<T[SubKey]> };
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & { [SubKey in K]: Maybe<T[SubKey]> };
export type MakeEmpty<T extends { [key: string]: unknown }, K extends keyof T> = { [_ in K]?: never };
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
export type RequireFields<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: NonNullable<T[P]> };
type GraphQLClientRequestHeaders = RequestOptions['requestHeaders'];
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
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

/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string; }
  String: { input: string; output: string; }
  Boolean: { input: boolean; output: boolean; }
  Int: { input: number; output: number; }
  Float: { input: number; output: number; }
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



export type ResolverTypeWrapper<T> = Promise<T> | T;


export type ResolverWithResolve<TResult, TParent, TContext, TArgs> = {
  resolve: ResolverFn<TResult, TParent, TContext, TArgs>;
};
export type Resolver<TResult, TParent = {}, TContext = {}, TArgs = {}> = ResolverFn<TResult, TParent, TContext, TArgs> | ResolverWithResolve<TResult, TParent, TContext, TArgs>;

export type ResolverFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => Promise<TResult> | TResult;

export type SubscriptionSubscribeFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => AsyncIterable<TResult> | Promise<AsyncIterable<TResult>>;

export type SubscriptionResolveFn<TResult, TParent, TContext, TArgs> = (
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;

export interface SubscriptionSubscriberObject<TResult, TKey extends string, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<{ [key in TKey]: TResult }, TParent, TContext, TArgs>;
  resolve?: SubscriptionResolveFn<TResult, { [key in TKey]: TResult }, TContext, TArgs>;
}

export interface SubscriptionResolverObject<TResult, TParent, TContext, TArgs> {
  subscribe: SubscriptionSubscribeFn<any, TParent, TContext, TArgs>;
  resolve: SubscriptionResolveFn<TResult, any, TContext, TArgs>;
}

export type SubscriptionObject<TResult, TKey extends string, TParent, TContext, TArgs> =
  | SubscriptionSubscriberObject<TResult, TKey, TParent, TContext, TArgs>
  | SubscriptionResolverObject<TResult, TParent, TContext, TArgs>;

export type SubscriptionResolver<TResult, TKey extends string, TParent = {}, TContext = {}, TArgs = {}> =
  | ((...args: any[]) => SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>)
  | SubscriptionObject<TResult, TKey, TParent, TContext, TArgs>;

export type TypeResolveFn<TTypes, TParent = {}, TContext = {}> = (
  parent: TParent,
  context: TContext,
  info: GraphQLResolveInfo
) => Maybe<TTypes> | Promise<Maybe<TTypes>>;

export type IsTypeOfResolverFn<T = {}, TContext = {}> = (obj: T, context: TContext, info: GraphQLResolveInfo) => boolean | Promise<boolean>;

export type NextResolverFn<T> = () => Promise<T>;

export type DirectiveResolverFn<TResult = {}, TParent = {}, TContext = {}, TArgs = {}> = (
  next: NextResolverFn<TResult>,
  parent: TParent,
  args: TArgs,
  context: TContext,
  info: GraphQLResolveInfo
) => TResult | Promise<TResult>;



/** Mapping between all available schema types and the resolvers types */
export type ResolversTypes = {
  CreateTelegramAppInput: CreateTelegramAppInput;
  String: ResolverTypeWrapper<Scalars['String']>;
  Int: ResolverTypeWrapper<Scalars['Int']>;
  CreateTelegramChannelsInput: CreateTelegramChannelsInput;
  Mutation: ResolverTypeWrapper<{}>;
  Query: ResolverTypeWrapper<{}>;
  TelegramAppModel: ResolverTypeWrapper<TelegramAppModel>;
  Boolean: ResolverTypeWrapper<Scalars['Boolean']>;
  TelegramChannelModel: ResolverTypeWrapper<TelegramChannelModel>;
  UpdateTelegramChannelByIdInput: UpdateTelegramChannelByIdInput;
};

/** Mapping between all available schema types and the resolvers parents */
export type ResolversParentTypes = {
  CreateTelegramAppInput: CreateTelegramAppInput;
  String: Scalars['String'];
  Int: Scalars['Int'];
  CreateTelegramChannelsInput: CreateTelegramChannelsInput;
  Mutation: {};
  Query: {};
  TelegramAppModel: TelegramAppModel;
  Boolean: Scalars['Boolean'];
  TelegramChannelModel: TelegramChannelModel;
  UpdateTelegramChannelByIdInput: UpdateTelegramChannelByIdInput;
};

export type MutationResolvers<ContextType = any, ParentType extends ResolversParentTypes['Mutation'] = ResolversParentTypes['Mutation']> = {
  createTelegramApp?: Resolver<ResolversTypes['TelegramAppModel'], ParentType, ContextType, RequireFields<MutationCreateTelegramAppArgs, 'createTelegramAppData'>>;
  createTelegramChannels?: Resolver<Array<ResolversTypes['TelegramChannelModel']>, ParentType, ContextType, RequireFields<MutationCreateTelegramChannelsArgs, 'createTelegramChannelsData'>>;
  updateTelegramChannelById?: Resolver<ResolversTypes['TelegramChannelModel'], ParentType, ContextType, RequireFields<MutationUpdateTelegramChannelByIdArgs, 'updateTelegramChannelByIdData'>>;
};

export type QueryResolvers<ContextType = any, ParentType extends ResolversParentTypes['Query'] = ResolversParentTypes['Query']> = {
  getTelegramAppById?: Resolver<Array<ResolversTypes['TelegramAppModel']>, ParentType, ContextType, RequireFields<QueryGetTelegramAppByIdArgs, 'id'>>;
  getTelegramAppsByAccount?: Resolver<Array<ResolversTypes['TelegramAppModel']>, ParentType, ContextType>;
  getTelegramChannelById?: Resolver<Array<ResolversTypes['TelegramChannelModel']>, ParentType, ContextType, RequireFields<QueryGetTelegramChannelByIdArgs, 'id'>>;
  getTelegramChannelsByAccount?: Resolver<Array<ResolversTypes['TelegramChannelModel']>, ParentType, ContextType>;
};

export type TelegramAppModelResolvers<ContextType = any, ParentType extends ResolversParentTypes['TelegramAppModel'] = ResolversParentTypes['TelegramAppModel']> = {
  account?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  apiHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  apiId?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  channels?: Resolver<Array<ResolversTypes['TelegramChannelModel']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  password?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  phone?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  phoneCodeHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  sessionString?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type TelegramChannelModelResolvers<ContextType = any, ParentType extends ResolversParentTypes['TelegramChannelModel'] = ResolversParentTypes['TelegramChannelModel']> = {
  accessHash?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  account?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  active?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  app?: Resolver<ResolversTypes['TelegramAppModel'], ParentType, ContextType>;
  channelId?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  getTelegramChannelsByAppId?: Resolver<Array<ResolversTypes['TelegramChannelModel']>, ParentType, ContextType>;
  id?: Resolver<ResolversTypes['Int'], ParentType, ContextType>;
  raw?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  selected?: Resolver<ResolversTypes['Boolean'], ParentType, ContextType>;
  username?: Resolver<ResolversTypes['String'], ParentType, ContextType>;
  __isTypeOf?: IsTypeOfResolverFn<ParentType, ContextType>;
};

export type Resolvers<ContextType = any> = {
  Mutation?: MutationResolvers<ContextType>;
  Query?: QueryResolvers<ContextType>;
  TelegramAppModel?: TelegramAppModelResolvers<ContextType>;
  TelegramChannelModel?: TelegramChannelModelResolvers<ContextType>;
};




export type SdkFunctionWrapper = <T>(action: (requestHeaders?:Record<string, string>) => Promise<T>, operationName: string, operationType?: string, variables?: any) => Promise<T>;


const defaultWrapper: SdkFunctionWrapper = (action, _operationName, _operationType, _variables) => action();

export function getSdk(client: GraphQLClient, withWrapper: SdkFunctionWrapper = defaultWrapper) {
  return {

  };
}
export type Sdk = ReturnType<typeof getSdk>;