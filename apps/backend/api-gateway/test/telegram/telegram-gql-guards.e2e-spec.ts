import request from 'supertest';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import {
  PERMISSIONS_KEY,
  PermissionGuard,
} from '@auth/guards/permission.guard';
import { TelegramAppResolver } from '@api/telegram/app/app.resolver';
import { TelegramChannelResolver } from '@api/telegram/channel/channel.resolver';
import { TelegramAuthResolver } from '@api/telegram/auth/auth.resolver';
import { TelegramLegacyAuthResolver } from '@api/telegram/auth/legacyauth.resolver';

const BASE_URL = process.env.BASE_URL || 'http://localhost:4000';

/**
 * The telegram GQL resolvers used to authenticate only (GqlAuthGuard), while
 * their REST twins enforced TelegramApp* / TelegramChannel* permissions.
 *
 * A behavioural e2e is not possible with the `signAs()` fixture: GqlAuthGuard
 * resolves the account through Gel's `ext::auth::ClientTokenIdentity`, which
 * only accepts a real Gel client token. So the permission wiring is pinned
 * statically here, and the guard-error path is pinned over HTTP below.
 */
const EXPECTED_PERMISSIONS: Array<[object, string, string]> = [
  [TelegramAppResolver.prototype, 'createTelegramApp', 'TelegramAppCreate'],
  [TelegramAppResolver.prototype, 'sendCodeById', 'TelegramAppUpdate'],
  [TelegramAppResolver.prototype, 'verifyCodeById', 'TelegramAppUpdate'],
  [TelegramAppResolver.prototype, 'deactivateById', 'TelegramAppUpdate'],
  [TelegramAppResolver.prototype, 'deleteTelegramAppById', 'TelegramAppDelete'],
  [TelegramAppResolver.prototype, 'getTelegramAppById', 'TelegramAppRead'],
  [
    TelegramAppResolver.prototype,
    'getTelegramAppsByAccount',
    'TelegramAppRead',
  ],
  [
    TelegramAppResolver.prototype,
    'getTelegramAppsCountByAccount',
    'TelegramAppRead',
  ],
  [
    TelegramAppResolver.prototype,
    'getAdminedPublicChannelsById',
    'TelegramAppRead',
  ],
  [
    TelegramChannelResolver.prototype,
    'createTelegramChannels',
    'TelegramChannelCreate',
  ],
  [
    TelegramChannelResolver.prototype,
    'updateTelegramChannelById',
    'TelegramChannelUpdate',
  ],
  [
    TelegramChannelResolver.prototype,
    'deleteTelegramChannelById',
    'TelegramChannelDelete',
  ],
  [
    TelegramChannelResolver.prototype,
    'getTelegramChannelById',
    'TelegramChannelRead',
  ],
  [
    TelegramChannelResolver.prototype,
    'getTelegramChannelsByAccount',
    'TelegramChannelRead',
  ],
  [
    TelegramChannelResolver.prototype,
    'getTelegramChannelsCountByAccount',
    'TelegramChannelRead',
  ],
  [TelegramAuthResolver.prototype, 'sendCodeById', 'TelegramAppUpdate'],
  [TelegramAuthResolver.prototype, 'verifyCodeById', 'TelegramAppUpdate'],
  [
    TelegramLegacyAuthResolver.prototype,
    'sendCodeByAppId',
    'TelegramAppUpdate',
  ],
  [
    TelegramLegacyAuthResolver.prototype,
    'verifyCodeByAppId',
    'TelegramAppUpdate',
  ],
];

describe('Telegram GQL guards (e2e)', () => {
  describe('permission metadata', () => {
    it.each(EXPECTED_PERMISSIONS)(
      '%s.%s requires %s',
      (prototype, method, permission) => {
        const handler = (prototype as Record<string, unknown>)[method];
        expect(handler).toBeDefined();
        expect(Reflect.getMetadata(PERMISSIONS_KEY, handler)).toEqual([
          permission,
        ]);
        const guards = Reflect.getMetadata(GUARDS_METADATA, handler) ?? [];
        expect(guards).toContain(PermissionGuard);
      },
    );
  });

  describe('guard error path', () => {
    // Covers two gateway bugs found while wiring the permissions: the global
    // ThrottlerGuard used to crash every GQL request on `req.ip`, and the
    // AllExceptionsFilter used to mask the real guard error as a 500
    // (`reading 'correlationId'`).
    it('returns the real Unauthorized error, not a masked 500', async () => {
      const response = await request(BASE_URL)
        .post('/graphql')
        .send({ query: 'query { getTelegramAppsByAccount { id } }' });

      expect(response.status).toBe(200);
      expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
    });
  });
});
