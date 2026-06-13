/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "\n  mutation createRole($createRoleData: CreateRoleInput!) {\n    createRole(createRoleData: $createRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n": typeof types.CreateRoleDocument,
    "\n  mutation updateRole($updateRoleData: UpdateRoleInput!) {\n    updateRole(updateRoleData: $updateRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n": typeof types.UpdateRoleDocument,
    "\n  query listRolesByOrgId($organizationId: ID!) {\n    listRolesByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      permissions\n    }\n  }\n": typeof types.ListRolesByOrgIdDocument,
    "\n  mutation acceptInvitation($token: String!) {\n    acceptInvitation(token: $token)\n  }\n": typeof types.AcceptInvitationDocument,
    "\n  mutation createInvitation($createInvitationData: CreateInvitationInput!) {\n    createInvitation(createInvitationData: $createInvitationData) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": typeof types.CreateInvitationDocument,
    "\n  query getInvitationByToken($token: String!) {\n    getInvitationByToken(token: $token) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": typeof types.GetInvitationByTokenDocument,
    "\n  query listInvitationsByOrgId($organizationId: ID!) {\n    listInvitationsByOrgId(organizationId: $organizationId) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": typeof types.ListInvitationsByOrgIdDocument,
    "\n  mutation deleteMember($id: ID!) {\n    deleteMember(id: $id)\n  }\n": typeof types.DeleteMemberDocument,
    "\n  mutation updateMember($id: ID!, $roleId: ID!) {\n    updateMember(id: $id, roleId: $roleId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": typeof types.UpdateMemberDocument,
    "\n  query getMember($id: ID!) {\n    getMember(id: $id) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": typeof types.GetMemberDocument,
    "\n  query listMembersByOrgId($organizationId: ID!) {\n    listMembersByOrgId(organizationId: $organizationId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": typeof types.ListMembersByOrgIdDocument,
    "\n  mutation createOrganization($createOrganizationData: CreateOrganizationInput!) {\n    createOrganization(createOrganizationData: $createOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": typeof types.CreateOrganizationDocument,
    "\n  mutation updateOrganization($updateOrganizationData: UpdateOrganizationInput!) {\n    updateOrganization(updateOrganizationData: $updateOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": typeof types.UpdateOrganizationDocument,
    "\n  query getOrganization($id: ID!) {\n    getOrganization(id: $id) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": typeof types.GetOrganizationDocument,
    "\n  query getOrganizations($accountId: ID!) {\n    getOrganizations(accountId: $accountId) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": typeof types.GetOrganizationsDocument,
    "\n  mutation createTeam($createTeamData: CreateTeamInput!) {\n    createTeam(createTeamData: $createTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n": typeof types.CreateTeamDocument,
    "\n  mutation deleteTeam($id: ID!) {\n    deleteTeam(id: $id)\n  }\n": typeof types.DeleteTeamDocument,
    "\n  mutation updateTeam($updateTeamData: UpdateTeamInput!) {\n    updateTeam(updateTeamData: $updateTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n": typeof types.UpdateTeamDocument,
    "\n  query getTeamsByOrgId($organizationId: ID!) {\n    getTeamsByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt,\n      members {\n        accountId,\n        joinedAt,\n        role\n      }\n    }\n  }\n": typeof types.GetTeamsByOrgIdDocument,
    "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n": typeof types.CreateContentDocument,
    "\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n": typeof types.CreatePublicationEmojisOrderDocument,
    "\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n": typeof types.CreatePublicationEmojisOrderExecutionDocument,
    "\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n": typeof types.CreatePublicationJoinsOrderDocument,
    "\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": typeof types.CreatePublicationJoinsOrderExecutionDocument,
    "\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n": typeof types.CreatePublicationViewsOrderDocument,
    "\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": typeof types.CreatePublicationViewsOrderExecutionDocument,
    "\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count,\n        executions {\n          id,\n          status\n        }\n      }\n    }\n": typeof types.GetPublicationEmojisOrderByIdDocument,
    "\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": typeof types.GetPublicationEmojisOrderExecutionByIdDocument,
    "\n  query getPublicationEmojisOrderExecutionsByTelegramAppId($telegramAppId: String!) {\n      getPublicationEmojisOrderExecutionsByTelegramAppId(telegramAppId: $telegramAppId) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": typeof types.GetPublicationEmojisOrderExecutionsByTelegramAppIdDocument,
    "\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n": typeof types.GetPublicationJoinsOrderByIdDocument,
    "\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": typeof types.GetPublicationJoinsOrderExecutionByIdDocument,
    "\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n": typeof types.GetPublicationViewsOrderByIdDocument,
    "\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n": typeof types.GetPublicationViewsOrderExecutionByIdDocument,
    "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": typeof types.CreatePlanDocument,
    "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n": typeof types.DeletePlanByIdDocument,
    "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": typeof types.UpdatePlanByIdDocument,
    "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n": typeof types.GetPlanByIdDocument,
    "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n": typeof types.GetPlansByChannelIdDocument,
    "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n": typeof types.CreatePublicationDocument,
    "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n": typeof types.DeletePublicationByIdDocument,
    "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n": typeof types.PublishPublicationByIdDocument,
    "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n": typeof types.UpdatePublicationByIdDocument,
    "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n": typeof types.GetPublicationByIdDocument,
    "\n  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {\n    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": typeof types.GetPublicationsByPlanIdDocument,
    "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n": typeof types.PresignedGetObjectDocument,
    "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n": typeof types.PresignedPutObjectDocument,
    "\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n": typeof types.GetPaymentCurrenciesDocument,
    "\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n": typeof types.CreatePaymentEvmInvoiceDocument,
    "\n  query getPaymentEvmInvoiceById($id: ID!) {\n    getPaymentEvmInvoiceById(id: $id) {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n": typeof types.GetPaymentEvmInvoiceByIdDocument,
    "\n  query getPaymentEvmInvoicesByAccount {\n    getPaymentEvmInvoicesByAccount {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n": typeof types.GetPaymentEvmInvoicesByAccountDocument,
    "\n  query getBalanceByAccount {\n    getBalanceByAccount {\n      balance\n    }\n  }\n": typeof types.GetBalanceByAccountDocument,
    "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n": typeof types.CreateTelegramAppDocument,
    "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n": typeof types.DeactivateByIdDocument,
    "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n": typeof types.DeleteTelegramAppByIdDocument,
    "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n": typeof types.SendCodeByIdDocument,
    "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n": typeof types.VerifyCodeByIdDocument,
    "\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n": typeof types.GetAdminedPublicChannelsByIdDocument,
    "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n": typeof types.GetTelegramAppByIdDocument,
    "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n": typeof types.GetTelegramAppsByAccountDocument,
    "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n": typeof types.GetTelegramAppsCountByAccountDocument,
    "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n": typeof types.CreateTelegramChannelsDocument,
    "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n": typeof types.DeleteTelegramChannelByIdDocument,
    "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n": typeof types.UpdateTelegramChannelByIdDocument,
    "\n  query getTelegramChannelById($id: ID!) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history {\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n": typeof types.GetTelegramChannelByIdDocument,
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id,\n        phone \n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n": typeof types.GetTelegramChannelsByAccountDocument,
    "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n": typeof types.GetTelegramChannelsCountByAccountDocument,
};
const documents: Documents = {
    "\n  mutation createRole($createRoleData: CreateRoleInput!) {\n    createRole(createRoleData: $createRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n": types.CreateRoleDocument,
    "\n  mutation updateRole($updateRoleData: UpdateRoleInput!) {\n    updateRole(updateRoleData: $updateRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n": types.UpdateRoleDocument,
    "\n  query listRolesByOrgId($organizationId: ID!) {\n    listRolesByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      permissions\n    }\n  }\n": types.ListRolesByOrgIdDocument,
    "\n  mutation acceptInvitation($token: String!) {\n    acceptInvitation(token: $token)\n  }\n": types.AcceptInvitationDocument,
    "\n  mutation createInvitation($createInvitationData: CreateInvitationInput!) {\n    createInvitation(createInvitationData: $createInvitationData) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": types.CreateInvitationDocument,
    "\n  query getInvitationByToken($token: String!) {\n    getInvitationByToken(token: $token) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": types.GetInvitationByTokenDocument,
    "\n  query listInvitationsByOrgId($organizationId: ID!) {\n    listInvitationsByOrgId(organizationId: $organizationId) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n": types.ListInvitationsByOrgIdDocument,
    "\n  mutation deleteMember($id: ID!) {\n    deleteMember(id: $id)\n  }\n": types.DeleteMemberDocument,
    "\n  mutation updateMember($id: ID!, $roleId: ID!) {\n    updateMember(id: $id, roleId: $roleId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": types.UpdateMemberDocument,
    "\n  query getMember($id: ID!) {\n    getMember(id: $id) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": types.GetMemberDocument,
    "\n  query listMembersByOrgId($organizationId: ID!) {\n    listMembersByOrgId(organizationId: $organizationId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n": types.ListMembersByOrgIdDocument,
    "\n  mutation createOrganization($createOrganizationData: CreateOrganizationInput!) {\n    createOrganization(createOrganizationData: $createOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": types.CreateOrganizationDocument,
    "\n  mutation updateOrganization($updateOrganizationData: UpdateOrganizationInput!) {\n    updateOrganization(updateOrganizationData: $updateOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": types.UpdateOrganizationDocument,
    "\n  query getOrganization($id: ID!) {\n    getOrganization(id: $id) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": types.GetOrganizationDocument,
    "\n  query getOrganizations($accountId: ID!) {\n    getOrganizations(accountId: $accountId) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n": types.GetOrganizationsDocument,
    "\n  mutation createTeam($createTeamData: CreateTeamInput!) {\n    createTeam(createTeamData: $createTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n": types.CreateTeamDocument,
    "\n  mutation deleteTeam($id: ID!) {\n    deleteTeam(id: $id)\n  }\n": types.DeleteTeamDocument,
    "\n  mutation updateTeam($updateTeamData: UpdateTeamInput!) {\n    updateTeam(updateTeamData: $updateTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n": types.UpdateTeamDocument,
    "\n  query getTeamsByOrgId($organizationId: ID!) {\n    getTeamsByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt,\n      members {\n        accountId,\n        joinedAt,\n        role\n      }\n    }\n  }\n": types.GetTeamsByOrgIdDocument,
    "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n": types.CreateContentDocument,
    "\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n": types.CreatePublicationEmojisOrderDocument,
    "\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n": types.CreatePublicationEmojisOrderExecutionDocument,
    "\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n": types.CreatePublicationJoinsOrderDocument,
    "\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": types.CreatePublicationJoinsOrderExecutionDocument,
    "\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n": types.CreatePublicationViewsOrderDocument,
    "\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n": types.CreatePublicationViewsOrderExecutionDocument,
    "\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count,\n        executions {\n          id,\n          status\n        }\n      }\n    }\n": types.GetPublicationEmojisOrderByIdDocument,
    "\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": types.GetPublicationEmojisOrderExecutionByIdDocument,
    "\n  query getPublicationEmojisOrderExecutionsByTelegramAppId($telegramAppId: String!) {\n      getPublicationEmojisOrderExecutionsByTelegramAppId(telegramAppId: $telegramAppId) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": types.GetPublicationEmojisOrderExecutionsByTelegramAppIdDocument,
    "\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n": types.GetPublicationJoinsOrderByIdDocument,
    "\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n": types.GetPublicationJoinsOrderExecutionByIdDocument,
    "\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n": types.GetPublicationViewsOrderByIdDocument,
    "\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n": types.GetPublicationViewsOrderExecutionByIdDocument,
    "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": types.CreatePlanDocument,
    "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n": types.DeletePlanByIdDocument,
    "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n": types.UpdatePlanByIdDocument,
    "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n": types.GetPlanByIdDocument,
    "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n": types.GetPlansByChannelIdDocument,
    "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n": types.CreatePublicationDocument,
    "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n": types.DeletePublicationByIdDocument,
    "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n": types.PublishPublicationByIdDocument,
    "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n": types.UpdatePublicationByIdDocument,
    "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n": types.GetPublicationByIdDocument,
    "\n  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {\n    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n": types.GetPublicationsByPlanIdDocument,
    "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n": types.PresignedGetObjectDocument,
    "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n": types.PresignedPutObjectDocument,
    "\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n": types.GetPaymentCurrenciesDocument,
    "\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n": types.CreatePaymentEvmInvoiceDocument,
    "\n  query getPaymentEvmInvoiceById($id: ID!) {\n    getPaymentEvmInvoiceById(id: $id) {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n": types.GetPaymentEvmInvoiceByIdDocument,
    "\n  query getPaymentEvmInvoicesByAccount {\n    getPaymentEvmInvoicesByAccount {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n": types.GetPaymentEvmInvoicesByAccountDocument,
    "\n  query getBalanceByAccount {\n    getBalanceByAccount {\n      balance\n    }\n  }\n": types.GetBalanceByAccountDocument,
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
    "\n  query getTelegramChannelById($id: ID!) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history {\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n": types.GetTelegramChannelByIdDocument,
    "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id,\n        phone \n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n": types.GetTelegramChannelsByAccountDocument,
    "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n": types.GetTelegramChannelsCountByAccountDocument,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createRole($createRoleData: CreateRoleInput!) {\n    createRole(createRoleData: $createRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n"): (typeof documents)["\n  mutation createRole($createRoleData: CreateRoleInput!) {\n    createRole(createRoleData: $createRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updateRole($updateRoleData: UpdateRoleInput!) {\n    updateRole(updateRoleData: $updateRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n"): (typeof documents)["\n  mutation updateRole($updateRoleData: UpdateRoleInput!) {\n    updateRole(updateRoleData: $updateRoleData) {\n      id,\n      name,\n      permissions\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query listRolesByOrgId($organizationId: ID!) {\n    listRolesByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      permissions\n    }\n  }\n"): (typeof documents)["\n  query listRolesByOrgId($organizationId: ID!) {\n    listRolesByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      permissions\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation acceptInvitation($token: String!) {\n    acceptInvitation(token: $token)\n  }\n"): (typeof documents)["\n  mutation acceptInvitation($token: String!) {\n    acceptInvitation(token: $token)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createInvitation($createInvitationData: CreateInvitationInput!) {\n    createInvitation(createInvitationData: $createInvitationData) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation createInvitation($createInvitationData: CreateInvitationInput!) {\n    createInvitation(createInvitationData: $createInvitationData) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getInvitationByToken($token: String!) {\n    getInvitationByToken(token: $token) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  query getInvitationByToken($token: String!) {\n    getInvitationByToken(token: $token) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query listInvitationsByOrgId($organizationId: ID!) {\n    listInvitationsByOrgId(organizationId: $organizationId) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  query listInvitationsByOrgId($organizationId: ID!) {\n    listInvitationsByOrgId(organizationId: $organizationId) {\n      id,\n      email,\n      organizationId,\n      role,\n      status,\n      expiresAt,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deleteMember($id: ID!) {\n    deleteMember(id: $id)\n  }\n"): (typeof documents)["\n  mutation deleteMember($id: ID!) {\n    deleteMember(id: $id)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updateMember($id: ID!, $roleId: ID!) {\n    updateMember(id: $id, roleId: $roleId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"): (typeof documents)["\n  mutation updateMember($id: ID!, $roleId: ID!) {\n    updateMember(id: $id, roleId: $roleId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getMember($id: ID!) {\n    getMember(id: $id) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"): (typeof documents)["\n  query getMember($id: ID!) {\n    getMember(id: $id) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query listMembersByOrgId($organizationId: ID!) {\n    listMembersByOrgId(organizationId: $organizationId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"): (typeof documents)["\n  query listMembersByOrgId($organizationId: ID!) {\n    listMembersByOrgId(organizationId: $organizationId) {\n      accountId,\n      email,\n      joinedAt,\n      role\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createOrganization($createOrganizationData: CreateOrganizationInput!) {\n    createOrganization(createOrganizationData: $createOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation createOrganization($createOrganizationData: CreateOrganizationInput!) {\n    createOrganization(createOrganizationData: $createOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updateOrganization($updateOrganizationData: UpdateOrganizationInput!) {\n    updateOrganization(updateOrganizationData: $updateOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation updateOrganization($updateOrganizationData: UpdateOrganizationInput!) {\n    updateOrganization(updateOrganizationData: $updateOrganizationData) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getOrganization($id: ID!) {\n    getOrganization(id: $id) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  query getOrganization($id: ID!) {\n    getOrganization(id: $id) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getOrganizations($accountId: ID!) {\n    getOrganizations(accountId: $accountId) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  query getOrganizations($accountId: ID!) {\n    getOrganizations(accountId: $accountId) {\n      id,\n      name,\n      description,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createTeam($createTeamData: CreateTeamInput!) {\n    createTeam(createTeamData: $createTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation createTeam($createTeamData: CreateTeamInput!) {\n    createTeam(createTeamData: $createTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deleteTeam($id: ID!) {\n    deleteTeam(id: $id)\n  }\n"): (typeof documents)["\n  mutation deleteTeam($id: ID!) {\n    deleteTeam(id: $id)\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updateTeam($updateTeamData: UpdateTeamInput!) {\n    updateTeam(updateTeamData: $updateTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n"): (typeof documents)["\n  mutation updateTeam($updateTeamData: UpdateTeamInput!) {\n    updateTeam(updateTeamData: $updateTeamData) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTeamsByOrgId($organizationId: ID!) {\n    getTeamsByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt,\n      members {\n        accountId,\n        joinedAt,\n        role\n      }\n    }\n  }\n"): (typeof documents)["\n  query getTeamsByOrgId($organizationId: ID!) {\n    getTeamsByOrgId(organizationId: $organizationId) {\n      id,\n      name,\n      description,\n      organizationId,\n      createdAt,\n      members {\n        accountId,\n        joinedAt,\n        role\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"): (typeof documents)["\n  mutation createContent($createContentData: CreateContentInput!) {\n    createContent(createContentData: $createContentData) {\n      id,\n      versionId,\n      raw\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationEmojisOrder(\n    $createPublicationEmojisOrderData: CreatePublicationEmojisOrderInput\n  !) {\n      createPublicationEmojisOrder(createPublicationEmojisOrderData: $createPublicationEmojisOrderData) {\n        id,\n        count\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationEmojisOrderExecution(\n    $createPublicationEmojisOrderExecutionData: CreatePublicationEmojisOrderExecutionInput!\n  ) {\n      createPublicationEmojisOrderExecution(\n        createPublicationEmojisOrderExecutionData: $createPublicationEmojisOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationJoinsOrder(\n    $createPublicationJoinsOrderData: CreatePublicationJoinsOrderInput\n  !) {\n      createPublicationJoinsOrder(createPublicationJoinsOrderData: $createPublicationJoinsOrderData) {\n        id,\n        count\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationJoinsOrderExecution(\n    $createPublicationJoinsOrderExecutionData: CreatePublicationJoinsOrderExecutionInput!\n  ) {\n      createPublicationJoinsOrderExecution(\n        createPublicationJoinsOrderExecutionData: $createPublicationJoinsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationViewsOrder(\n    $createPublicationViewsOrderData: CreatePublicationViewsOrderInput\n  !) {\n      createPublicationViewsOrder(createPublicationViewsOrderData: $createPublicationViewsOrderData) {\n        id,\n        count\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"): (typeof documents)["\n  mutation createPublicationViewsOrderExecution(\n    $createPublicationViewsOrderExecutionData: CreatePublicationViewsOrderExecutionInput!\n  ) {\n      createPublicationViewsOrderExecution(\n        createPublicationViewsOrderExecutionData: $createPublicationViewsOrderExecutionData\n      ) {\n        id\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count,\n        executions {\n          id,\n          status\n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationEmojisOrderById($id: ID!) {\n      getPublicationEmojisOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count,\n        executions {\n          id,\n          status\n        }\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationEmojisOrderExecutionById($id: ID!) {\n      getPublicationEmojisOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationEmojisOrderExecutionsByTelegramAppId($telegramAppId: String!) {\n      getPublicationEmojisOrderExecutionsByTelegramAppId(telegramAppId: $telegramAppId) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationEmojisOrderExecutionsByTelegramAppId($telegramAppId: String!) {\n      getPublicationEmojisOrderExecutionsByTelegramAppId(telegramAppId: $telegramAppId) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"): (typeof documents)["\n  query getPublicationJoinsOrderById($id: ID!) {\n      getPublicationJoinsOrderById(id: $id) {\n        id,\n        publication {\n          id\n        },\n        count\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationJoinsOrderExecutionById($id: ID!) {\n      getPublicationJoinsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId, \n        order { \n          id \n        }\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n"): (typeof documents)["\n  query getPublicationViewsOrderById($id: ID!) {\n      getPublicationViewsOrderById(id: $id) {\n        id,\n        publication { \n          id \n        },\n        count\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n"): (typeof documents)["\n  query getPublicationViewsOrderExecutionById($id: ID!) {\n      getPublicationViewsOrderExecutionById(id: $id) {\n        id,\n        telegramAppId,\n        order { \n          id \n        }\n      }\n    }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation createPlan($createPlanData: CreatePlanInput!) {\n    createPlan(createPlanData: $createPlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePlanById($id: ID!) {\n    deletePlanById(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  mutation updatePlanById($updatePlanData: UpdatePlanInput!) {\n    updatePlanById(updatePlanData: $updatePlanData) {\n      id,\n      name,\n      channel { id },\n      startDate,\n      endDate\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlanById($id: ID!) {\n    getPlanById(id: $id) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        id\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPlansByChannelId($channelId: String!) {\n    getPlansByChannelId(channelId: $channelId) {\n      id,\n      name,\n      startDate,\n      endDate,\n      totalPublicationsCount,\n      archivedPublicationsCount,\n      createdPublicationsCount,\n      plannedPublicationsCount,\n      publishedPublicationsCount,\n      channel {\n        app {\n          id\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation createPublication($createPublicationData: CreatePublicationInput!) {\n    createPublication(createPublicationData: $createPublicationData) {\n      id\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation deletePublicationById($id: ID!) {\n    deletePublicationById(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation publishPublicationById($id: ID!) {\n    publishPublicationById(id: $id) {\n      id\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"): (typeof documents)["\n  mutation updatePublicationById($updatePublicationData: UpdatePublicationInput!) {\n    updatePublicationById(updatePublicationData: $updatePublicationData) {\n      id\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPublicationById($id: ID!) {\n    getPublicationById(id: $id) {\n      id,\n      content {\n        id,\n        versionId,\n        raw\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n      orders {\n        id,\n        count,\n        completed,\n        totalExecutionsCount,\n        archivedExecutionsCount,\n        createdExecutionsCount,\n        processedExecutionsCount,\n        completedExecutionsCount,\n        canceledExecutionsCount,\n        status\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {\n    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"): (typeof documents)["\n  query getPublicationsByPlanId($planId: String!, $offset: Float, $limit: Float) {\n    getPublicationsByPlanId(planId: $planId, offset: $offset, limit: $limit) {\n      id,\n      content {\n        id\n      },\n      postId,\n      plan {\n        id,\n        name,\n        startDate,\n        endDate\n      },\n      channel {\n        id,\n        username\n      },\n      status,\n      startDate,\n      endDate\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedGetObject($presignedGetObject: PresignedGetObjectInput!) {\n    presignedGetObject(presignedGetObject: $presignedGetObject) {\n      url\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"): (typeof documents)["\n  query presignedPutObject($presignedPutObject: PresignedPutObjectInput!) {\n    presignedPutObject(presignedPutObject: $presignedPutObject) {\n      url\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n"): (typeof documents)["\n  query getPaymentCurrencies($getPaymentCurrenciesData: GetPaymentCurrenciesInput!) {\n    getPaymentCurrencies(getPaymentCurrenciesData: $getPaymentCurrenciesData) {\n      id,\n      name,\n      symbol\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n"): (typeof documents)["\n  mutation createPaymentEvmInvoice($createPaymentEvmInvoiceData: CreatePaymentEvmInvoiceInput!) {\n    createPaymentEvmInvoice(createPaymentEvmInvoiceData: $createPaymentEvmInvoiceData) {\n      id,\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPaymentEvmInvoiceById($id: ID!) {\n    getPaymentEvmInvoiceById(id: $id) {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPaymentEvmInvoiceById($id: ID!) {\n    getPaymentEvmInvoiceById(id: $id) {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getPaymentEvmInvoicesByAccount {\n    getPaymentEvmInvoicesByAccount {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getPaymentEvmInvoicesByAccount {\n    getPaymentEvmInvoicesByAccount {\n      id,\n      account,\n      chainId,\n      createdDate,\n      updatedDate,\n      startDate,\n      endDate,\n      amount {\n        id,\n        value,\n        currency {\n          id,\n          name,\n          symbol\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getBalanceByAccount {\n    getBalanceByAccount {\n      balance\n    }\n  }\n"): (typeof documents)["\n  query getBalanceByAccount {\n    getBalanceByAccount {\n      balance\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramApp($createTelegramAppData: CreateTelegramAppInput!) {\n    createTelegramApp(createTelegramAppData: $createTelegramAppData) {\n      id,\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"): (typeof documents)["\n  mutation deactivateById($id: ID!) {\n    deactivateById(id: $id) {\n      active \n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramAppById($id: ID!) {\n    deleteTelegramAppById(id: $id) {\n      id \n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"): (typeof documents)["\n  mutation sendCodeById($id: ID!) {\n    sendCodeById(id: $id) {\n      sent\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"): (typeof documents)["\n  mutation verifyCodeById($id: ID!, $code: String!) {\n    verifyCodeById(id: $id, code: $code) {\n      verified\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n"): (typeof documents)["\n  query getAdminedPublicChannelsById($id: ID!) {\n    getAdminedPublicChannelsById (id: $id) {\n      title,\n      participantsCount,\n      username,\n      accessHash,\n      creator,\n      channelId,\n      date\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppById($id: ID!) {\n    getTelegramAppById (id: $id) {\n      id,\n      apiId,\n      apiHash,\n      account,    \n      active,\n      phone \n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsByAccount {\n    getTelegramAppsByAccount {\n      id,\n      apiId,\n      apiHash,\n      phone,\n      active\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramAppsCountByAccount {\n    getTelegramAppsCountByAccount {\n      count\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"): (typeof documents)["\n  mutation createTelegramChannels($createTelegramChannelsData: CreateTelegramChannelsInput!) {\n    createTelegramChannels(createTelegramChannelsData: $createTelegramChannelsData) {\n      channels {\n        id,\n        username\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"): (typeof documents)["\n  mutation deleteTelegramChannelById($id: ID!) {\n    deleteTelegramChannelById(id: $id) {\n      id \n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"): (typeof documents)["\n  mutation updateTelegramChannelById($updateTelegramChannelByIdData: UpdateTelegramChannelByIdInput!) {\n    updateTelegramChannelById(updateTelegramChannelByIdData: $updateTelegramChannelByIdData) {\n      id,\n      username\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramChannelById($id: ID!) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history {\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelById($id: ID!) {\n    getTelegramChannelById(id: $id) {\n      id,\n      accessHash,\n      account,\n      channelId,\n      selected,\n      username,\n      info {\n        blocked,\n        hiddenPrehistory,\n        antispam,\n        participantsHidden,\n        about,\n        participantsCount,\n        adminsCount,\n        kickedCount,\n        bannedCount,\n        onlineCount,\n        unreadCount,\n        pinnedMsgId,\n        linkedChatId\n      },\n      history {\n        id,\n        type,\n        text,\n        reactions {\n          count,\n          reactionEmoji {\n            type,\n            emoji\n          }\n        }\n      }\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id,\n        phone \n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsByAccount {\n    getTelegramChannelsByAccount {\n      id,\n      accessHash,\n      account,\n      app {\n        id,\n        phone \n      },\n      channelId,\n      selected,\n      username\n    }\n  }\n"];
/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"): (typeof documents)["\n  query getTelegramChannelsCountByAccount {\n    getTelegramChannelsCountByAccount {\n      count\n    }\n  }\n"];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;