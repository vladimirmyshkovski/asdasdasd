import { Injectable } from '@nestjs/common';
import { GelService } from '@kvads/gel-module';
import {
  GetAutoImportAppsReturns,
  getAutoImportApps,
  SetChannelLastImportedTgIdArgs,
  SetChannelLastImportedTgIdReturns,
  setChannelLastImportedTgId,
} from '@apps/backend/telegram-service/edgeql/queries';
import { AutoImportAppState } from '../dto';

@Injectable()
export class AutoImportDatabaseProvider {
  constructor(private readonly $gel: GelService) {}

  /**
   * Applications that have at least one channel with auto-import enabled,
   * together with the channels and the watermark of every channel.
   */
  async getAutoImportApps(): Promise<AutoImportAppState[]> {
    const apps: GetAutoImportAppsReturns = await getAutoImportApps(
      this.$gel.client,
    );
    return apps.map((app) => ({
      id: app.id,
      organizationId: app.organizationId,
      apiId: app.apiId,
      apiHash: app.apiHash,
      sessionString: app.sessionString,
      channels: app.channels.map((channel) => ({
        id: channel.id,
        username: channel.username,
        channelId: channel.channelId,
        accessHash: channel.accessHash,
        lastImportedTgId:
          channel.lastImportedTgId === null
            ? null
            : Number(channel.lastImportedTgId),
      })),
    }));
  }

  /**
   * Moves the watermark of a channel forward. The watermark is only moved
   * after a successful import, so a failed import is retried.
   */
  async setChannelLastImportedTgId(
    input: SetChannelLastImportedTgIdArgs,
  ): Promise<SetChannelLastImportedTgIdReturns | null> {
    return await setChannelLastImportedTgId(this.$gel.client, input);
  }
}
