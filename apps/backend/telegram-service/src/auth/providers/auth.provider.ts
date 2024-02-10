import { Api, TelegramClient } from 'telegram';
import { Injectable } from '@nestjs/common';
import { TelegramAppClientParser } from '../../app/parsers';

/**
 *
 * @typedef {Object} SendCodeRequest
 * @property {string} phoneCodeHash - Phone code hash
 * @property {boolean} isCodeViaApp - is this code sent via app
 */

/**
 *
 * @typedef {Object} SendCodeResponse
 * @property {string} phoneCodeHash - Phone code hash
 * @property {boolean} isCodeViaApp - is this code sent via app
 */

/**
 *
 * @typedef {Object} SignInWithPasswordRequest
 * @property{TelegramClient} client - TelegramClient object
 * @property {number} apiId - Telegram App api ID
 * @property {string} apiHash - Telegram App api hash
 * @property {string} password - Telegram App password
 */

/**
 *
 * @class {TelegramAppClientAuthProvider}
 * @typedef {Object}
 * @property {string} phoneCodeHash - Phone code hash
 * @property {boolean} isCodeViaApp - is this code sent via app
 */
@Injectable()
export class TelegramAuthenticationProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  /**
   * The first step of the authorization
   *
   * @param   {SendCodeRequest} ( client, apiId, apiHash, phone )
   *          Reueqst
   * @returns {SendCodeResponse}
   *          Response from the Telegram server
   */
  async sendCode({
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

  /**
   * The second step of the authorization. Optional step, required only if password was set.
   *
   * @method
   * @param {SignInWithPasswordRequest} - TelegramClient object
   */
  async signInWithPassword({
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
    const response = await client.signInWithPassword(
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
    const user = this.parser.parseUser(response);
    console.log('user', user);
  }

  /**
   * The third and the last step of the authorization.
   * User sent code from Telegram and if this its valid, telegram returns a Session string
   *
   * @method
   * @param {TelegramClient} client - TelegramClient object
   * @param {number} apiId - Telegram App api ID
   * @param {string} apiHash - Telegram App api hash
   * @param {string} password - Telegram App password
   */
  async signIn({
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
    const response = await client.invoke(
      new Api.auth.SignIn({
        phoneNumber,
        phoneCodeHash,
        phoneCode,
      }),
    );
    if (response.className === 'auth.AuthorizationSignUpRequired') {
      throw new Error('Sign up');
    } else if (response.className === 'auth.Authorization') {
      const user = this.parser.parseUser(response.user);
      console.log('user', user);
      if (response.setupPasswordRequired) {
        return { passwordRequired: true };
        // TODO: HERE WE NEED ASK PASSWORD FROM USER
      }
    }
  }
}

@Injectable()
export class TelegramAuthenticationLegacyProvider {
  constructor(private readonly parser: TelegramAppClientParser) {}

  /**
   * The first step of the authorization
   *
   * @param   {SendCodeRequest} ( client, apiId, apiHash, phone )
   *          Reueqst
   * @returns {SendCodeResponse}
   *          Response from the Telegram server
   */
  async sendCode({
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

  /**
   * The second step of the authorization. Optional step, required only if password was set.
   *
   * @method
   * @param {SignInWithPasswordRequest} - TelegramClient object
   */
  async signInWithPassword({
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
    const response = await client.signInWithPassword(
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
    const user = this.parser.parseUser(response);
    console.log('user', user);
  }

  /**
   * The third and the last step of the authorization.
   * User sent code from Telegram and if this its valid, telegram returns a Session string
   *
   * @method
   * @param {TelegramClient} client - TelegramClient object
   * @param {number} apiId - Telegram App api ID
   * @param {string} apiHash - Telegram App api hash
   * @param {string} password - Telegram App password
   */
  async signIn({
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
    const response = await client.invoke(
      new Api.auth.SignIn({
        phoneNumber,
        phoneCodeHash,
        phoneCode,
      }),
    );
    if (response.className === 'auth.AuthorizationSignUpRequired') {
      throw new Error('Sign up');
    } else if (response.className === 'auth.Authorization') {
      const user = this.parser.parseUser(response.user);
      console.log('user', user);
      if (response.setupPasswordRequired) {
        return { passwordRequired: true };
        // TODO: HERE WE NEED ASK PASSWORD FROM USER
      }
    }
  }
}
