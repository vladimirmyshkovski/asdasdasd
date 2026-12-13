import {
  getTelegramAppAdminedPublicChannelsById,
  getTelegramAppById,
  getTelegramChannelsByAccount,
} from "@kvads/gql/src";
import { notAddedYet } from "./public-channels";

/**
 * Everything the public-channels table needs: the app, the channels the bot
 * admins, and which of them this app already stores.
 */
export async function loadPublicChannels(appId: string, token: string) {
  const app = await getTelegramAppById({ id: appId }, { token });
  if (!app) {
    return null;
  }
  const admined =
    (await getTelegramAppAdminedPublicChannelsById({ id: appId }, { token })) ??
    [];
  const accountChannels = (await getTelegramChannelsByAccount({ token })) ?? [];
  const added = accountChannels.filter(
    (channel) => channel.app?.id === app.id,
  );
  return { app, available: notAddedYet(admined, added), added };
}

export type PublicChannelsPage = NonNullable<
  Awaited<ReturnType<typeof loadPublicChannels>>
>;
