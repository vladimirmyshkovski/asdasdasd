import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { TelegramAppClientParser } from '../../app/parser';
import { StringSession } from 'telegram/sessions';
import { FloodWaitError } from 'telegram/errors';

function generatePromise() {
  let resolve: (value: unknown) => void;
  let reject: (reason?: any) => void;
  resolve = () => {};
  reject = () => {};
  const promise = new Promise((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });

  return { resolve, reject, promise };
}

type GlobalPromisesMap = {
  [id: string]: ReturnType<typeof generatePromise>;
};

@Injectable()
export class TelegramAuthenticationClientProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  private globalPhoneCodePromises: GlobalPromisesMap = {};

  getClient({
    stringSession,
    apiId,
    apiHash,
    options,
  }: {
    stringSession: string;
    apiId: number;
    apiHash: string;
    options: { connectionRetries: number };
  }): TelegramClient {
    return new TelegramClient(stringSession, apiId, apiHash, options);
  }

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

  private async start({
    client,
    id,
    phone,
    password,
  }: {
    client: TelegramClient;
    id: string;
    phone: string;
    password: string;
  }) {
    this.globalPhoneCodePromises[id] = generatePromise();
    console.log(
      'this.globalPhoneCodePromises[id]',
      this.globalPhoneCodePromises[id],
    );
    await client.start({
      phoneNumber: async () => await Promise.resolve(phone),
      password: async () => await Promise.resolve(password),
      phoneCode: async () => {
        if (id in this.globalPhoneCodePromises) {
          const code = (await this.globalPhoneCodePromises[id]
            .promise) as string;
          return code;
        }
        throw new Error('key does not exist in this.globalPhoneCodePromises');
      },
      onError: (err: any) => {
        console.error(
          'error in TelegramAuthenticationClientProvider.startClient',
          err,
        );
        if (err instanceof FloodWaitError) {
          throw Error('Flood');
        }
        console.error(err);
        throw Error('InvalidPhoneCIde');
      },
    });
  }

  async getSession(params: {
    id: string;
    apiId: number | string;
    apiHash: string;
    phone: string;
    password: string;
  }): Promise<{ session: string }> {
    console.log('params', params);
    const { id, apiHash, phone, password } = params;
    const apiId = Number(params.apiId);
    console.log('apiId', apiId);
    /*
    const client = this.getClient({
      apiId: apiId,
      apiHash,
      stringSession: '',
      options: { connectionRetries: 5 },
    });
    */
    const client = new TelegramClient(new StringSession(''), apiId, apiHash, {
      connectionRetries: 1,
    });

    console.log('client', client);

    try {
      await this.start({ client, id, phone, password });
    } catch (error) {
      if (error instanceof Error) {
        if (error.message === 'Flood') {
          throw Error('Flood 2');
        }
      }
    }

    const credentials = {
      apiId,
      apiHash,
      password,
      sessionString: client.session.save(),
    };

    console.log('credentials', credentials);
    const session = `${credentials.sessionString}`;
    return { session };
  }

  async verify(params: {
    id: string;
    code: string;
  }): Promise<{ verified: boolean }> {
    const { id, code } = params;
    console.log('id', id);
    console.log('code', code);
    try {
      if (id in this.globalPhoneCodePromises) {
        this.globalPhoneCodePromises[id].resolve(code);
        return { verified: true };
      }
      return { verified: false };
    } catch (error) {
      return { verified: false };
    }
  }
  /*
  async inviteToChannel({ client, channel, users }: InviteToChannelInputDto) {
    return await client.invoke(
      new Api.channels.InviteToChannel({ channel, users }),
    );
  }

  async getMessages({ client, channel, id }: GetMessagesInputDto) {
    return await client.invoke(new Api.channels.GetMessages({ channel, id }));
  }

  async getMessagesViews({
    client,
    peer,
    id,
    increment,
  }: GetMessagesViewsInputDto) {
    return await client.invoke(
      new Api.messages.GetMessagesViews({ peer, id, increment }),
    );
  }

  async getAdminedPublicChannels(
    payload: GetAdminedPublicChannelsByAppIdInputDto & {
      client: TelegramClient;
    },
  ) {
    try {
      const { client, byLocation, checkLimit } = payload;
      console.log('payload', payload);
      console.log('client', client);
      if (!client) {
        throw Error('Client does not exist!');
      }
      const channels = [];
      const response = await client.invoke(
        new Api.channels.GetAdminedPublicChannels({ byLocation, checkLimit }),
      );
      for (const chat of response.chats) {
        const channel = this.parser.parseChat(chat);
        if (channel) {
          channels.push(channel);
        }
      }

      await client.disconnect();
      return { channels };
    } catch (error) {
      console.error('error', error);
      return { channels: [] };
    }
  }
  */
}
