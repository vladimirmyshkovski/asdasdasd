"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.gql = void 0;
const types = require("./graphql");
const documents = {
    "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n": types.CreateContentDocument,
    "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": types.CreatePlanDocument,
    "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n": types.DeletePlanByIdDocument,
    "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": types.UpdatePlanByIdDocument,
    "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n": types.GetPlanByIdDocument,
    "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n": types.GetPlansByChannelIdDocument,
    "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n": types.CreatePublicationDocument,
    "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n": types.DeletePublicationByIdDocument,
    "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n": types.PublishPublicationByIdDocument,
    "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n": types.UpdatePublicationByIdDocument,
    "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": types.GetPublicationByIdDocument,
    "\n  query getPublicationsByPlanId($planId: String!) {\n    getPublicationsByPlanId(planId: $planId) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": types.GetPublicationsByPlanIdDocument,
    "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n": types.PresignedGetObjectDocument,
    "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n": types.PresignedPutObjectDocument,
    "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n": types.CreateTelegramAppDocument,
    "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n": types.DeactivateByIdDocument,
    "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n": types.DeleteTelegramAppByIdDocument,
    "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n": types.SendCodeByIdDocument,
    "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n": types.VerifyCodeByIdDocument,
    "\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n": types.GetAdminedPublicChannelsByIdDocument,
    "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": types.GetTelegramAppByIdDocument,
    "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n": types.GetTelegramAppsByAccountDocument,
    "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n": types.GetTelegramAppsCountByAccountDocument,
    "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n": types.CreateTelegramChannelsDocument,
    "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n": types.DeleteTelegramChannelByIdDocument,
    "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n": types.UpdateTelegramChannelByIdDocument,
    "\n  query getTelegramChannelById($id: ID!, $offset: Int, $limit: Int) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history (offset: $offset, limit: $limit){\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n": types.GetTelegramChannelByIdDocument,
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id\n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n": types.GetTelegramChannelsByAccountDocument,
    "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n": types.GetTelegramChannelsCountByAccountDocument,
};
function gql(source) {
    var _a;
    return (_a = documents[source]) !== null && _a !== void 0 ? _a : {};
}
exports.gql = gql;
//# sourceMappingURL=gql.js.map