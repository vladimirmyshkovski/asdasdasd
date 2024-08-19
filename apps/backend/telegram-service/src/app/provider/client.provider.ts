import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { TelegramAppClientParser } from '../parser/';
import { StringSession } from 'telegram/sessions/StringSession';

@Injectable()
export class TelegramAppClientProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  // async connect(client: TelegramClient) {
  //   if (!client.connected) await client.connect();
  // }

  // async disconnect(client: TelegramClient) {
  //   if (client.connected) await client.disconnect();
  // }

  // getClient({
  //   stringSession,
  //   apiId,
  //   apiHash,
  //   options,
  // }: GetClientInputDto): TelegramClient {
  //   return new TelegramClient(
  //     new StringSession(stringSession),
  //     apiId,
  //     apiHash,
  //     options,
  //   );
  // }

  private async sendCode({
    client,
    apiId,
    apiHash,
    phone,
  }: {
    client: TelegramClient;
    apiId: number;
    apiHash: string;
    phone: string;
  }): Promise<{ phoneCodeHash: string; isCodeViaApp: boolean }> {
    return await client.sendCode(
      {
        apiId,
        apiHash,
      },
      phone,
    );
  }

  private async signInWithPassword({
    client,
    apiId,
    apiHash,
    password,
  }: {
    client: TelegramClient;
    apiId: number;
    apiHash: string;
    password: string;
  }) {
    await client.signInWithPassword(
      {
        apiId,
        apiHash,
      },
      {
        password: async () => password,
        onError: (err) => {
          throw err;
        },
      },
    );
  }

  private async signIn({
    client,
    phoneNumber,
    phoneCode,
    phoneCodeHash,
  }: {
    client: TelegramClient;
    phoneNumber: string;
    phoneCode: string;
    phoneCodeHash: string;
  }) {
    return await client.invoke(
      new Api.auth.SignIn({
        phoneNumber,
        phoneCodeHash,
        phoneCode,
      }),
    );
  }

  /////////////// Sending Media ///////////////

  ////////////////////////////////////////
}
