import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
declare const documents: {
    "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n": DocumentNode<types.CreateContentMutation, types.Exact<{
        createContentData: types.CreateContentInput;
    }>>;
    "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": DocumentNode<types.CreatePlanMutation, types.Exact<{
        createPlanData: types.CreatePlanInput;
    }>>;
    "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n": DocumentNode<types.DeletePlanByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": DocumentNode<types.UpdatePlanByIdMutation, types.Exact<{
        updatePlanData: types.UpdatePlanInput;
    }>>;
    "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n": DocumentNode<types.GetPlanByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n": DocumentNode<types.GetPlansByChannelIdQuery, types.Exact<{
        channelId: string;
    }>>;
    "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n": DocumentNode<types.CreatePublicationMutation, types.Exact<{
        createPublicationData: types.CreatePublicationInput;
    }>>;
    "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n": DocumentNode<types.DeletePublicationByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n": DocumentNode<types.PublishPublicationByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n": DocumentNode<types.UpdatePublicationByIdMutation, types.Exact<{
        updatePublicationData: types.UpdatePublicationInput;
    }>>;
    "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": DocumentNode<types.GetPublicationByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": DocumentNode<types.GetPublicationsByPlanIdQuery, types.Exact<{
        planId: string;
    }>>;
    "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n": DocumentNode<types.PresignedGetObjectQuery, types.Exact<{
        presignedGetObject: types.PresignedGetObjectInput;
    }>>;
    "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n": DocumentNode<types.PresignedPutObjectQuery, types.Exact<{
        presignedPutObject: types.PresignedPutObjectInput;
    }>>;
    "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n": DocumentNode<types.CreateTelegramAppMutation, types.Exact<{
        createTelegramAppData: types.CreateTelegramAppInput;
    }>>;
    "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n": DocumentNode<types.DeactivateByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n": DocumentNode<types.DeleteTelegramAppByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n": DocumentNode<types.SendCodeByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n": DocumentNode<types.VerifyCodeByIdMutation, types.Exact<{
        id: string;
        code: string;
    }>>;
    "\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n": DocumentNode<types.GetAdminedPublicChannelsByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": DocumentNode<types.GetTelegramAppByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n": DocumentNode<types.GetTelegramAppsByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
    "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n": DocumentNode<types.GetTelegramAppsCountByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
    "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n": DocumentNode<types.CreateTelegramChannelsMutation, types.Exact<{
        createTelegramChannelsData: types.CreateTelegramChannelsInput;
    }>>;
    "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n": DocumentNode<types.DeleteTelegramChannelByIdMutation, types.Exact<{
        id: string;
    }>>;
    "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n": DocumentNode<types.UpdateTelegramChannelByIdMutation, types.Exact<{
        updateTelegramChannelByIdData: types.UpdateTelegramChannelByIdInput;
    }>>;
    "\n  query getTelegramChannelById($id: ID!, $offset: Int, $limit: Int) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history (offset: $offset, limit: $limit){\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n": DocumentNode<types.GetTelegramChannelByIdQuery, types.Exact<{
        id: string;
        offset?: types.InputMaybe<number> | undefined;
        limit?: types.InputMaybe<number> | undefined;
    }>>;
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n": DocumentNode<types.GetTelegramChannelsByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
    "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n": DocumentNode<types.GetTelegramChannelsCountByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
};
export declare function gql(source: string): unknown;
export declare function gql(source: "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"): (typeof documents)["\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"];
export declare function gql(source: "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"): (typeof documents)["\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"];
export declare function gql(source: "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"];
export declare function gql(source: "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"): (typeof documents)["\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"];
export declare function gql(source: "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"): (typeof documents)["\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"];
export declare function gql(source: "\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n"): (typeof documents)["\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"];
export declare function gql(source: "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"): (typeof documents)["\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelById($id: ID!, $offset: Int, $limit: Int) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history (offset: $offset, limit: $limit){\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelById($id: ID!, $offset: Int, $limit: Int) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history (offset: $offset, limit: $limit){\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"];
export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
export {};
