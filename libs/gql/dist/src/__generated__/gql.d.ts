import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
declare const documents: {
    "\n  query getTelegramAppById($id: String!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": DocumentNode<types.GetTelegramAppByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      active,\n      accessHash,\n      account,\n      channelId,\n      raw,\n      selected,\n      username\n    }\n  }\n": DocumentNode<types.GetTelegramChannelsByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
};
export declare function gql(source: string): unknown;
export declare function gql(source: "\n  query getTelegramAppById($id: String!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppById($id: String!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      active,\n      accessHash,\n      account,\n      channelId,\n      raw,\n      selected,\n      username\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      active,\n      accessHash,\n      account,\n      channelId,\n      raw,\n      selected,\n      username\n    }\n  }\n"];
export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
export {};
