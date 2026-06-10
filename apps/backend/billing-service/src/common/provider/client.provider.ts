import { TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { GetClientInputDto } from '../dto';
import { StringSession } from 'telegram/sessions/StringSession';
import { BaseTelegramChannelService } from '../../channel/service';
import { SchedulerRegistry } from '@nestjs/schedule';

@Injectable()
export class TelegramClientProvider {
  constructor(private schedulerRegistry: SchedulerRegistry) {}
  private clients: Map<number, TelegramClient> = new Map<
    number,
    TelegramClient
  >();
  public static readonly TIMEOUT_TIME = 10000;

  async connect(apiId: number) {
    const client = this.getWithoutCreatingClient(apiId);
    const connected = client.connected;
    if (!connected) await client.connect();
    this.resetTimeout(apiId);
  }

  private getTimeout(apiId: number) {
    return setTimeout(async () => {
      await this.disconnect(apiId);
      console.log(`client with apiId: ${apiId} destoyed`);
    }, TelegramClientProvider.TIMEOUT_TIME);
  }

  private async disconnect(apiId: number) {
    const client = this.getWithoutCreatingClient(apiId);
    if (client.connected) await client.destroy();
    //this.deleteClient(apiId);
  }

  private createClient({
    stringSession,
    apiId,
    apiHash,
    options,
  }: GetClientInputDto): TelegramClient {
    this.schedulerRegistry.addTimeout(apiId.toString(), this.getTimeout(apiId));
    const client = new TelegramClient(
      new StringSession(stringSession),
      apiId,
      apiHash,
      options,
    );
    this.clients.set(apiId, client);
    return client;
  }

  private resetTimeout(apiId: number) {
    const client = this.getWithoutCreatingClient(apiId);
    this.schedulerRegistry.deleteTimeout(client.apiId.toString());
    this.schedulerRegistry.addTimeout(
      client.apiId.toString(),
      this.getTimeout(apiId),
    );
  }

  private getWithoutCreatingClient(apiId: number): TelegramClient {
    const client = this.clients.get(apiId);
    if (!client) {
      throw new Error(`client with apiId: ${apiId} is not exists`);
    }
    return client;
  }

  getClient({
    stringSession,
    apiId,
    apiHash,
    options,
    appId,
  }: GetClientInputDto): TelegramClient {
    const client = this.clients.get(apiId);
    if (!client) {
      return this.createClient({
        stringSession,
        apiId,
        apiHash,
        options,
        appId,
      });
    }

    return client;
  }

  private deleteClient(apiId: number) {
    if (this.clients.has(apiId)) this.clients.delete(apiId);
  }
}
