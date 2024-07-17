import { TelegramClient } from 'telegram';
import { StringSession } from 'telegram/sessions';
import { Injectable } from '@nestjs/common';
import { TelegramAppClientParser } from '../parser/';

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
export class TelegramLegacyAppAuthenticationProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  private globalPhoneCodePromises: GlobalPromisesMap = {};

  async sendCodeByAppId(params: {
    id: string;
    apiId: number | string;
    apiHash: string;
    phone: string;
    password: string;
  }): Promise<{ session: string }> {
    const { id, apiHash, phone, password } = params;
    const apiId = Number(params.apiId);
    console.log('params', params);
    /*
    const client = this.getClient({
      apiId: apiId,
      apiHash,
      stringSession: '',
      options: { connectionRetries: 5 },
    });
    */
    const client = new TelegramClient(new StringSession(''), apiId, apiHash, {
      connectionRetries: 5,
    });

    this.globalPhoneCodePromises[id] = generatePromise();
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
        console.error('error', err);
      },
    });

    const credentials = {
      apiId,
      apiHash,
      password,
      sessionString: client.session.save(),
    };
    const session = `${credentials.sessionString}`;
    return { session };
  }

  async verifyCodeByAppId(params: {
    id: string;
    code: string;
  }): Promise<{ sent: boolean }> {
    const { id, code } = params;
    if (id in this.globalPhoneCodePromises) {
      this.globalPhoneCodePromises[id].resolve(code);
      return { sent: true };
    }
    return { sent: false };
  }
}
