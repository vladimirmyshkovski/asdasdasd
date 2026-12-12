import { execFileSync } from 'child_process';
import { join } from 'path';
import { firstValueFrom, Observable } from 'rxjs';
import { ClientGrpcProxy, Transport } from '@nestjs/microservices';
import request from 'supertest';
import {
  freshApiKey,
  signAs,
  uniqueId,
  uniqueUuid,
} from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';
const GRPC_URL = process.env.TELEGRAM_GRPC_URL || 'localhost:4003';
const PROTO_DIR = join(
  __dirname,
  '../../../../../libs/proto/src/source/proto/telegram',
);
const TELEGRAM_GEL_DSN =
  process.env.TELEGRAM_GEL_DSN ||
  'gel://edgedb:secret@localhost:5656/telegram?tls_security=insecure';

interface AppRpc {
  updateTelegramAppById(request: unknown): Observable<unknown>;
  getAllTelegramAppIds(request: unknown): Observable<unknown>;
}

interface ChannelRpc {
  getTelegramChannelsByAppId(request: unknown): Observable<unknown>;
}

interface PostRpc {
  createTelegramPost(request: unknown): Observable<unknown>;
  getTelegramPostById(request: unknown): Observable<unknown>;
  getTelegramPostsCountByChannelId(request: unknown): Observable<unknown>;
  updateTelegramPostById(request: unknown): Observable<unknown>;
  deleteTelegramPostById(request: unknown): Observable<unknown>;
}

interface BotRpc {
  createTelegramBot(request: unknown): Observable<unknown>;
  getTelegramBotById(request: unknown): Observable<unknown>;
  getTelegramBotsByAccount(request: unknown): Observable<unknown>;
  getTelegramBotsCountByAccount(request: unknown): Observable<unknown>;
}

interface SeededChannel {
  id: string;
  username: string;
  channelId: string;
  accessHash: string;
}

function createGrpcClient(protoFile: string): ClientGrpcProxy {
  return new ClientGrpcProxy({
    url: GRPC_URL,
    package: 'telegram',
    protoPath: join(PROTO_DIR, protoFile),
    loader: { longs: Number },
  });
}

function gelJson(query: string): unknown {
  const output = execFileSync(
    'gel',
    [
      '--no-cli-update-check',
      '--dsn',
      TELEGRAM_GEL_DSN,
      'query',
      query,
      '-F',
      'json',
    ],
    { encoding: 'utf-8' },
  );
  return JSON.parse(output.trim());
}

/**
 * Channel creation goes through MTProto, so a DB-only e2e seeds the row
 * directly. Everything after (get/list/count/update/delete) is own logic.
 */
function seedChannel(appId: string): SeededChannel {
  const username = uniqueId('tgch').replace(/-/g, '');
  const channelId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const accessHash = uniqueId('hash').replace(/-/g, '');
  const rows = gelJson(`
    SELECT (INSERT TelegramChannel {
      app := (SELECT TelegramApp FILTER .id = <uuid>'${appId}' LIMIT 1),
      username := '${username}',
      selected := false,
      channelId := '${channelId}',
      accessHash := '${accessHash}',
      raw := to_json('{}')
    }) { id }
  `) as Array<{ id: string }>;
  return { id: rows[0].id, username, channelId, accessHash };
}

describe('Telegram own methods (e2e)', () => {
  const api = request(BASE_URL);
  let apiKey: string;
  let accountId: string;
  let organizationId: string;
  let authorization: string;

  let appRpc: AppRpc;
  let channelRpc: ChannelRpc;
  let postRpc: PostRpc;
  let botRpc: BotRpc;
  let appClient: ClientGrpcProxy;
  let channelGrpcClient: ClientGrpcProxy;
  let postGrpcClient: ClientGrpcProxy;
  let botGrpcClient: ClientGrpcProxy;

  let appId: string;
  let channel: SeededChannel;
  let postChannel: SeededChannel;
  let postId: string;

  beforeAll(async () => {
    const fresh = await freshApiKey();
    apiKey = fresh.apiKey;
    accountId = fresh.accountId;
    organizationId = fresh.organizationId;
    authorization = signAs(accountId, organizationId);

    appClient = createGrpcClient('app.proto');
    channelGrpcClient = createGrpcClient('channel.proto');
    postGrpcClient = createGrpcClient('post.proto');
    botGrpcClient = createGrpcClient('bot.proto');
    appRpc = appClient.getService<AppRpc>('TelegramAppService');
    channelRpc = channelGrpcClient.getService<ChannelRpc>(
      'TelegramChannelService',
    );
    postRpc = postGrpcClient.getService<PostRpc>('TelegramPostService');
    botRpc = botGrpcClient.getService<BotRpc>('TelegramBotService');
  }, 60000);

  afterAll(async () => {
    await Promise.all([
      appClient?.close(),
      channelGrpcClient?.close(),
      postGrpcClient?.close(),
      botGrpcClient?.close(),
    ]);
  });

  describe('TelegramAppService', () => {
    it('creates an app', async () => {
      const response = await api
        .post('/telegram/apps')
        .set('Authorization', authorization)
        .send({
          // Deliberately different from the JWT org: the controller must
          // override it with the authenticated account.
          organizationId: uniqueUuid(),
          name: uniqueId('app'),
          phone: `+995599${String(Date.now()).slice(-5)}${Math.floor(Math.random() * 10)}`,
          apiId: String(Date.now()),
          apiHash: uniqueId('hash'),
          password: '',
        });

      expect(response.status).toBe(201);
      expect(response.body.success?.id).toBeDefined();
      appId = response.body.success.id;
    });

    it('gets an app by id', async () => {
      const response = await api
        .get(`/telegram/apps/${appId}`)
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body.id ?? response.body.success?.id).toBe(appId);
    });

    it('lists apps by organization', async () => {
      const response = await api
        .get('/telegram/apps')
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      const apps = response.body.success?.apps ?? response.body.apps;
      expect(Array.isArray(apps)).toBe(true);
      expect(apps.some((app: { id: string }) => app.id === appId)).toBe(true);
    });

    it('counts apps by organization', async () => {
      const response = await api
        .get('/telegram/apps/count')
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
      expect(response.body.count).toBeGreaterThanOrEqual(1);
    });

    it('updates an app by id (gRPC)', async () => {
      const response = (await firstValueFrom(
        appRpc.updateTelegramAppById({
          id: appId,
          organizationId,
          active: true,
        }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBe(appId);
      expect(response.error).toBeUndefined();
    });

    it('lists all app ids (gRPC)', async () => {
      const response = (await firstValueFrom(
        appRpc.getAllTelegramAppIds({ limit: 100 }),
      )) as { success?: { appIds: string[] }; error?: unknown };

      expect(response.success?.appIds).toContain(appId);
    });
  });

  describe('TelegramChannelService', () => {
    beforeAll(() => {
      channel = seedChannel(appId);
    });

    it('rejects channel creation for an app from another organization', async () => {
      const other = await freshApiKey();
      const response = await api
        .post('/telegram/channels')
        .set('X-API-KEY', other.apiKey)
        .send({ appId, username: 'cross-tenant', title: 't', about: 'a' });

      // getTelegramAppById answers UNRECOGNIZED with an empty message when the
      // tenant filter hides the app, and the unified helper maps the unknown
      // code to 502. The rejection still happens before any channel is created.
      expect(response.status).toBe(502);
      // Stringify the body: Nest wraps exception responses differently for
      // HTTP and gRPC-derived errors.
      expect(JSON.stringify(response.body)).toContain(
        'Telegram app request failed',
      );
    });

    it('gets a channel by id', async () => {
      const response = await api
        .get(`/telegram/channels/${channel.id}`)
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
      expect(response.body.success?.id).toBe(channel.id);
    });

    it('lists channels by organization', async () => {
      const response = await api
        .get('/telegram/channels')
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
      expect(
        response.body.success?.channels?.some(
          (row: { id: string }) => row.id === channel.id,
        ),
      ).toBe(true);
    });

    it('counts channels by organization', async () => {
      const response = await api
        .get('/telegram/channels/count')
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(200);
      expect(response.body.success?.count).toBeGreaterThanOrEqual(1);
    });

    it('lists channels by app id (gRPC)', async () => {
      const response = (await firstValueFrom(
        channelRpc.getTelegramChannelsByAppId({
          appId,
          organizationId,
        }),
      )) as { success?: { channels: Array<{ id: string }> }; error?: unknown };

      expect(
        response.success?.channels?.some((row) => row.id === channel.id),
      ).toBe(true);
    });

    it('updates a channel by id', async () => {
      const username = `${channel.username}upd`.slice(0, 32);
      const response = await api
        .patch(`/telegram/channels/${channel.id}`)
        .set('X-API-KEY', apiKey)
        .send({
          id: channel.id,
          appId,
          username,
          raw: '{}',
          selected: true,
          channelId: channel.channelId,
          accessHash: channel.accessHash,
        });

      expect(response.status).toBe(200);
      expect(response.body.success?.id).toBe(channel.id);
      channel.username = username;
    });
  });

  describe('TelegramPostService', () => {
    beforeAll(() => {
      postChannel = seedChannel(appId);
    });

    it('creates a post', async () => {
      const response = (await firstValueFrom(
        postRpc.createTelegramPost({
          channel: postChannel.id,
          raw: JSON.stringify({ fileIds: [] }),
          url: 'https://example.com/telegram-post',
          organizationId,
        }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBeDefined();
      postId = response.success!.id;
    });

    it('gets a post by id', async () => {
      const response = (await firstValueFrom(
        postRpc.getTelegramPostById({ id: postId, organizationId }),
      )) as {
        success?: { channel: string; url: string };
        error?: unknown;
      };

      expect(response.success?.channel).toBe(postChannel.id);
      expect(response.success?.url).toBe('https://example.com/telegram-post');
    });

    it('counts posts by channel id', async () => {
      const response = (await firstValueFrom(
        postRpc.getTelegramPostsCountByChannelId({
          id: postChannel.id,
          organizationId,
        }),
      )) as { success?: { count: number }; error?: unknown };

      expect(response.success?.count).toBe(1);
    });

    it('updates a post by id', async () => {
      const response = (await firstValueFrom(
        postRpc.updateTelegramPostById({
          id: postId,
          channel: postChannel.id,
          raw: JSON.stringify({ fileIds: [] }),
          url: 'https://example.com/telegram-post-updated',
          organizationId,
        }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBe(postId);
    });

    it('deletes a post by id', async () => {
      const response = (await firstValueFrom(
        postRpc.deleteTelegramPostById({ id: postId, organizationId }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBe(postId);
    });
  });

  describe('TelegramBotService', () => {
    let botId: string;

    it('creates a bot', async () => {
      const response = (await firstValueFrom(
        botRpc.createTelegramBot({
          organizationId,
          name: uniqueId('bot'),
          token: uniqueId('token'),
        }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBeDefined();
      botId = response.success!.id;
    });

    it('gets a bot by id', async () => {
      const response = (await firstValueFrom(
        botRpc.getTelegramBotById({ id: botId, organizationId }),
      )) as { success?: { id: string }; error?: unknown };

      expect(response.success?.id).toBe(botId);
    });

    it('lists bots by organization', async () => {
      const response = (await firstValueFrom(
        botRpc.getTelegramBotsByAccount({ organizationId }),
      )) as {
        success?: { bots: Array<{ id: string }> };
        error?: unknown;
      };

      expect(response.success?.bots?.some((bot) => bot.id === botId)).toBe(
        true,
      );
    });

    it('counts bots by organization', async () => {
      const response = (await firstValueFrom(
        botRpc.getTelegramBotsCountByAccount({ organizationId }),
      )) as { success?: { count: number }; error?: unknown };

      expect(response.success?.count).toBeGreaterThanOrEqual(1);
    });
  });

  describe('cleanup', () => {
    it('deletes channels by id', async () => {
      for (const id of [channel.id, postChannel.id]) {
        const response = await api
          .delete(`/telegram/channels/${id}`)
          .set('X-API-KEY', apiKey);
        expect(response.status).toBe(200);
        expect(response.body.success?.id).toBe(id);
      }
    });

    it('deletes an app by id', async () => {
      const response = await api
        .delete(`/telegram/apps/${appId}`)
        .set('Authorization', authorization);

      expect(response.status).toBe(200);
    });
  });
});
