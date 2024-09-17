import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
declare const documents: {
    "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n": DocumentNode<types.CreateContentMutation, types.Exact<{
        createContentData: types.CreateContentInput;
    }>>;
    "\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n": DocumentNode<types.CreatePublicationEmojisOrderMutation, types.Exact<{
        createPublicationEmojisOrderData: types.CreatePublicationEmojisOrderInput;
    }>>;
    "\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n": DocumentNode<types.CreatePublicationEmojisOrderExecutionMutation, types.Exact<{
        createPublicationEmojisOrderExecutionData: types.CreatePublicationEmojisOrderExecutionInput;
    }>>;
    "\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n": DocumentNode<types.CreatePublicationJoinsOrderMutation, types.Exact<{
        createPublicationJoinsOrderData: types.CreatePublicationJoinsOrderInput;
    }>>;
    "\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": DocumentNode<types.CreatePublicationJoinsOrderExecutionMutation, types.Exact<{
        createPublicationJoinsOrderExecutionData: types.CreatePublicationJoinsOrderExecutionInput;
    }>>;
    "\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n": DocumentNode<types.CreatePublicationViewsOrderMutation, types.Exact<{
        createPublicationViewsOrderData: types.CreatePublicationViewsOrderInput;
    }>>;
    "\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": DocumentNode<types.CreatePublicationViewsOrderExecutionMutation, types.Exact<{
        createPublicationViewsOrderExecutionData: types.CreatePublicationViewsOrderExecutionInput;
    }>>;
    "\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n": DocumentNode<types.GetPublicationEmojisOrderByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": DocumentNode<types.GetPublicationEmojisOrderExecutionByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n": DocumentNode<types.GetPublicationJoinsOrderByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": DocumentNode<types.GetPublicationJoinsOrderExecutionByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n": DocumentNode<types.GetPublicationViewsOrderByIdQuery, types.Exact<{
        id: string;
    }>>;
    "\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n": DocumentNode<types.GetPublicationViewsOrderExecutionByIdQuery, types.Exact<{
        id: string;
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
    "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n": DocumentNode<types.GetPublicationByIdQuery, types.Exact<{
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
    "\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n": DocumentNode<types.GetPaymentCurrenciesQuery, types.Exact<{
        getPaymentCurrenciesData: types.GetPaymentCurrenciesInput;
    }>>;
    "\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n": DocumentNode<types.CreatePaymentEvmInvoiceMutation, types.Exact<{
        createPaymentEvmInvoiceData: types.CreatePaymentEvmInvoiceInput;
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
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n": DocumentNode<types.GetTelegramChannelsByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
    "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n": DocumentNode<types.GetTelegramChannelsCountByAccountQuery, types.Exact<{
        [key: string]: never;
    }>>;
};
export declare function gql(source: string): unknown;
export declare function gql(source: "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"): (typeof documents)["\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"): (typeof documents)["\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"): (typeof documents)["\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n"): (typeof documents)["\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n"];
export declare function gql(source: "\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n"];
export declare function gql(source: "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"];
export declare function gql(source: "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"];
export declare function gql(source: "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"];
export declare function gql(source: "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"];
export declare function gql(source: "\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n"): (typeof documents)["\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n"): (typeof documents)["\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"): (typeof documents)["\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"];
export declare function gql(source: "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"];
export declare function gql(source: "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"): (typeof documents)["\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"];
export declare function gql(source: "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"): (typeof documents)["\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"];
export declare function gql(source: "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"];
export declare function gql(source: "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"];
export declare function gql(source: "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"): (typeof documents)["\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"];
export declare function gql(source: "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"];
export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<infer TType, any> ? TType : never;
export {};
