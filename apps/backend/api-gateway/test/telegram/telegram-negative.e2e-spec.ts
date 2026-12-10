import request from 'supertest';
import {
  freshApiKey,
  freshApiKeyWithoutPermissions,
  signAs,
  uniqueUuid,
} from '../helpers';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

describe('Telegram negative paths (e2e)', () => {
  const api = request(BASE_URL);
  let apiKey: string;
  let authorization: string;
  let noPermsAuthorization: string;
  let noPermsApiKey: string;

  beforeAll(async () => {
    const fresh = await freshApiKey();
    apiKey = fresh.apiKey;
    authorization = signAs(fresh.accountId, fresh.organizationId);

    const noPerms = await freshApiKeyWithoutPermissions();
    noPermsApiKey = noPerms.apiKey;
    noPermsAuthorization = signAs(noPerms.accountId, noPerms.organizationId);
  });

  describe('TelegramAppService auth', () => {
    it('rejects create without JWT', async () => {
      const response = await api.post('/telegram/apps').send({});
      expect(response.status).toBe(401);
    });

    it('rejects list without JWT', async () => {
      const response = await api.get('/telegram/apps');
      expect(response.status).toBe(401);
    });

    it('rejects count without JWT', async () => {
      const response = await api.get('/telegram/apps/count');
      expect(response.status).toBe(401);
    });

    it('rejects delete without JWT', async () => {
      const response = await api.delete(`/telegram/apps/${uniqueUuid()}`);
      expect(response.status).toBe(401);
    });
  });

  it('returns 403 for app list with a key that lacks TelegramAppRead', async () => {
    const response = await api
      .get('/telegram/apps')
      .set('Authorization', noPermsAuthorization);

    expect(response.status).toBe(403);
  });

  it('returns 403 for app create without TelegramAppCreate', async () => {
    const response = await api
      .post('/telegram/apps')
      .set('Authorization', noPermsAuthorization)
      .send({});

    expect(response.status).toBe(403);
  });

  it('returns 403 for app delete without TelegramAppDelete', async () => {
    const response = await api
      .delete(`/telegram/apps/${uniqueUuid()}`)
      .set('Authorization', noPermsAuthorization);

    expect(response.status).toBe(403);
  });

  describe('TelegramAppService validation', () => {
    const validBody = {
      organizationId: '00000000-0000-0000-0000-000000000000',
      name: 'negative-test',
      phone: '+995599130125',
      apiId: '1',
      apiHash: 'hash',
      password: '',
    };

    it('rejects an invalid phone with 400', async () => {
      const response = await api
        .post('/telegram/apps')
        .set('Authorization', authorization)
        .send({ ...validBody, phone: 'not-a-phone' });

      expect(response.status).toBe(400);
    });

    it('rejects an unknown field with 400', async () => {
      const response = await api
        .post('/telegram/apps')
        .set('Authorization', authorization)
        .send({ ...validBody, isAdmin: true });

      expect(response.status).toBe(400);
    });

    it('rejects a non-UUID app id with 400', async () => {
      const response = await api
        .get('/telegram/apps/not-a-uuid')
        .set('Authorization', authorization);

      expect(response.status).toBe(400);
    });
  });

  describe('TelegramChannelService auth', () => {
    it('rejects list without an API key', async () => {
      const response = await api.get('/telegram/channels');
      expect(response.status).toBe(401);
    });

    it('rejects count without an API key', async () => {
      const response = await api.get('/telegram/channels/count');
      expect(response.status).toBe(401);
    });

    it('rejects update without an API key', async () => {
      const response = await api
        .patch(`/telegram/channels/${uniqueUuid()}`)
        .send({});
      expect(response.status).toBe(401);
    });

    it('rejects delete without an API key', async () => {
      const response = await api.delete(`/telegram/channels/${uniqueUuid()}`);
      expect(response.status).toBe(401);
    });

    it('rejects a non-UUID channel id with 400', async () => {
      const response = await api
        .get('/telegram/channels/not-a-uuid')
        .set('X-API-KEY', apiKey);

      expect(response.status).toBe(400);
    });

    it('returns 403 for channel list with a key lacking TelegramChannelRead', async () => {
      const response = await api
        .get('/telegram/channels')
        .set('X-API-KEY', noPermsApiKey);

      expect(response.status).toBe(403);
    });

    it('returns 403 for channel create without TelegramChannelCreate', async () => {
      const response = await api
        .post('/telegram/channels')
        .set('X-API-KEY', noPermsApiKey)
        .send({});

      expect(response.status).toBe(403);
    });

    it('returns 403 for channel update without TelegramChannelUpdate', async () => {
      const response = await api
        .patch(`/telegram/channels/${uniqueUuid()}`)
        .set('X-API-KEY', noPermsApiKey)
        .send({});

      expect(response.status).toBe(403);
    });

    it('returns 403 for channel delete without TelegramChannelDelete', async () => {
      const response = await api
        .delete(`/telegram/channels/${uniqueUuid()}`)
        .set('X-API-KEY', noPermsApiKey);

      expect(response.status).toBe(403);
    });

    it('rejects channel create without appId with 400', async () => {
      const response = await api
        .post('/telegram/channels')
        .set('X-API-KEY', apiKey)
        .send({ username: 'channel', title: 'title', about: 'about' });

      expect(response.status).toBe(400);
    });

    it('rejects channel update without required fields with 400', async () => {
      const response = await api
        .patch(`/telegram/channels/${uniqueUuid()}`)
        .set('X-API-KEY', apiKey)
        .send({});

      expect(response.status).toBe(400);
    });
  });

  describe('Telegram proxy / legacy auth', () => {
    it('rejects proxy sendCode without JWT', async () => {
      const response = await api.post(
        `/telegram/proxy/apps/sendCode/${uniqueUuid()}`,
      );
      expect(response.status).toBe(401);
    });

    it('rejects legacy sendCode without JWT', async () => {
      const response = await api.post(
        `/telegram/auth/legacy/sendCode/${uniqueUuid()}`,
      );
      expect(response.status).toBe(401);
    });

    it('rejects proxy verify without a code with 400', async () => {
      const response = await api
        .post(`/telegram/proxy/apps/verify/${uniqueUuid()}`)
        .set('Authorization', authorization)
        .send({});

      expect(response.status).toBe(400);
    });

    it('returns 403 for proxy sendCode without TelegramAppUpdate', async () => {
      const response = await api
        .post(`/telegram/proxy/apps/sendCode/${uniqueUuid()}`)
        .set('Authorization', noPermsAuthorization);

      expect(response.status).toBe(403);
    });

    it('returns 403 for proxy verify without TelegramAppUpdate', async () => {
      const response = await api
        .post(`/telegram/proxy/apps/verify/${uniqueUuid()}`)
        .set('Authorization', noPermsAuthorization)
        .send({});

      expect(response.status).toBe(403);
    });

    it('returns 403 for legacy sendCode without TelegramAppUpdate', async () => {
      const response = await api
        .post(`/telegram/auth/legacy/sendCode/${uniqueUuid()}`)
        .set('Authorization', noPermsAuthorization);

      expect(response.status).toBe(403);
    });

    it('returns 403 for legacy verify without TelegramAppUpdate', async () => {
      const response = await api
        .post(`/telegram/auth/legacy/verify/${uniqueUuid()}`)
        .set('Authorization', noPermsAuthorization)
        .send({});

      expect(response.status).toBe(403);
    });
  });
});
