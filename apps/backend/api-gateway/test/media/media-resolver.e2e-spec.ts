import { INestApplication } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { ClientGrpc } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { MinioClientService } from '@kvads/minio-client-module';
import { ORGANIZATION_SERVICE_NAME } from '@proto/auth/organization.pb';
import { of } from 'rxjs';
import request from 'supertest';
import {
  GqlAuthGuard,
  GqlThrottlerGuard,
  PermissionGuard,
} from '../../src/auth';
import { PERMISSIONS_KEY } from '../../src/auth/guards/permission.guard';
import { AccountService } from '../../src/auth/account/account.service';
import { PresignedUrlResolver } from '../../src/media/media.resolver';
import { MediaService } from '../../src/media/media.service';

const SECRET = 'media-resolver-e2e-secret';
const ACCOUNT_ID = '00000000-0000-4000-8000-000000000001';
const ORG_ID = '00000000-0000-4000-8000-000000000002';
const OTHER_ORG_ID = '00000000-0000-4000-8000-000000000003';
const BUCKET = 'bucket';

const LIMIT = 'THROTTLER:LIMITdefault';
const TTL = 'THROTTLER:TTLdefault';

const PRESIGNED_GET = `
  query PresignedGet($input: PresignedGetObjectInput!) {
    presignedGetObject(presignedGetObject: $input) {
      url
    }
  }
`;

const PRESIGNED_PUT = `
  query PresignedPut($input: PresignedPutObjectInput!) {
    presignedPutObject(presignedPutObject: $input) {
      url
    }
  }
`;

const OPERATIONS = [
  {
    name: 'presignedGetObject',
    query: PRESIGNED_GET,
    variables: {
      input: { bucketName: BUCKET, objectName: 'cover.png' },
    },
    permission: 'MediaRead',
  },
  {
    name: 'presignedPutObject',
    query: PRESIGNED_PUT,
    variables: {
      input: { bucketName: BUCKET, objectName: 'cover.png' },
    },
    permission: 'MediaUpload',
  },
];

describe('Media resolver (e2e)', () => {
  let app: INestApplication;
  let jwt: JwtService;
  let granted: Set<string>;

  const presignedPutObject = jest.fn();
  const presignedGetObject = jest.fn();
  const minioClientService = {
    presignedPutObject,
    presignedGetObject,
  };
  const listOrganizations = jest.fn(() =>
    of({ success: { organizations: [] as Array<{ id: string }> } }),
  );
  const checkPermission = jest.fn(
    async ({ permission }: { permission: string }) => ({
      success: { hasPermission: granted.has(permission) },
    }),
  );

  beforeAll(async () => {
    jwt = new JwtService({ secret: SECRET });

    const moduleRef = await Test.createTestingModule({
      imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: true,
        }),
      ],
      providers: [
        PresignedUrlResolver,
        MediaService,
        { provide: MinioClientService, useValue: minioClientService },
        GqlAuthGuard,
        PermissionGuard,
        Reflector,
        { provide: JwtService, useValue: jwt },
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) =>
              key === 'MINIO_BUCKET_NAME' ? BUCKET : undefined,
            getOrThrow: () => SECRET,
          },
        },
        {
          provide: AccountService,
          useValue: {
            getCurrentAccount: jest.fn(async () => ({
              success: { account: ACCOUNT_ID, email: '' },
            })),
          },
        },
        {
          provide: ORGANIZATION_SERVICE_NAME,
          useValue: {
            getService: () => ({ checkPermission, listOrganizations }),
          } as unknown as ClientGrpc,
        },
      ],
    })
      // Per-method throttling is pinned through handler metadata below; the
      // resolver spec focuses on auth, permissions, validation and key scoping.
      .overrideGuard(GqlThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    granted = new Set();
    jest.clearAllMocks();
    presignedPutObject.mockResolvedValue('https://minio.test/put');
    presignedGetObject.mockResolvedValue('https://minio.test/get');
    listOrganizations.mockReturnValue(
      of({ success: { organizations: [] } }),
    );
  });

  function token(expiresIn = 3600): string {
    return `Bearer ${jwt.sign(
      { sub: ACCOUNT_ID, account: ACCOUNT_ID },
      { expiresIn },
    )}`;
  }

  async function gql(
    query: string,
    variables?: Record<string, unknown>,
    options: { authorization?: string; orgId?: string } = {},
  ) {
    const req = request(app.getHttpServer()).post('/graphql');
    if (options.authorization) {
      req.set('Authorization', options.authorization);
    }
    if (options.orgId) {
      req.set('X-Org-Id', options.orgId);
    }
    return req.send({ query, variables });
  }

  function allowed(...permissions: string[]) {
    granted = new Set(permissions);
  }

  describe('permission and throttle metadata', () => {
    it.each(OPERATIONS)(
      '$name requires $permission, PermissionGuard and a 20/60s throttle',
      ({ name, permission }) => {
        const handler = (
          PresignedUrlResolver.prototype as Record<string, unknown>
        )[name];

        expect(handler).toBeDefined();
        expect(Reflect.getMetadata(PERMISSIONS_KEY, handler)).toEqual([
          permission,
        ]);
        const guards = Reflect.getMetadata(GUARDS_METADATA, handler) ?? [];
        expect(guards).toContain(GqlAuthGuard);
        expect(guards).toContain(PermissionGuard);
        expect(Reflect.getMetadata(LIMIT, handler)).toBe(20);
        expect(Reflect.getMetadata(TTL, handler)).toBe(60_000);
      },
    );
  });

  describe('authentication', () => {
    it.each(OPERATIONS)(
      'rejects $name without a token',
      async ({ query, variables }) => {
        const response = await gql(query, variables);

        expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
      },
    );

    it('rejects an invalid token', async () => {
      const response = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: 'Bearer not-a-jwt',
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
    });

    it('rejects an expired token', async () => {
      const response = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(-60),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
    });
  });

  describe('permissions', () => {
    it.each(OPERATIONS)(
      'rejects $name without $permission',
      async ({ query, variables }) => {
        allowed();
        const response = await gql(query, variables, {
          authorization: token(),
          orgId: ORG_ID,
        });

        expect(response.body.errors?.[0]?.message).toBe(
          'Insufficient permissions',
        );
        expect(presignedPutObject).not.toHaveBeenCalled();
        expect(presignedGetObject).not.toHaveBeenCalled();
      },
    );

    it('allows MediaRead to presign GET but not PUT', async () => {
      allowed('MediaRead');

      const get = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      expect(get.body.errors).toBeUndefined();
      expect(get.body.data.presignedGetObject.url).toBe(
        'https://minio.test/get',
      );

      const put = await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      expect(put.body.errors?.[0]?.message).toBe('Insufficient permissions');
      expect(presignedPutObject).not.toHaveBeenCalled();
    });

    it('allows MediaUpload to presign PUT but not GET', async () => {
      allowed('MediaUpload');

      const put = await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      expect(put.body.errors).toBeUndefined();
      expect(put.body.data.presignedPutObject.url).toBe(
        'https://minio.test/put',
      );

      const get = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      expect(get.body.errors?.[0]?.message).toBe('Insufficient permissions');
      expect(presignedGetObject).not.toHaveBeenCalled();
    });

    it('checks the permission against the resolved organization', async () => {
      allowed('MediaRead');
      await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(checkPermission.mock.calls[0][0]).toEqual({
        accountId: ACCOUNT_ID,
        organizationId: ORG_ID,
        permission: 'MediaRead',
      });
    });
  });

  describe('tenant isolation', () => {
    it('scopes keys to the organization from X-Org-Id', async () => {
      allowed('MediaUpload', 'MediaRead');

      await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: OTHER_ORG_ID,
      });

      expect(presignedPutObject).toHaveBeenNthCalledWith(1, {
        bucketName: BUCKET,
        objectName: `${ORG_ID}/cover.png`,
      });
      expect(presignedPutObject).toHaveBeenNthCalledWith(2, {
        bucketName: BUCKET,
        objectName: `${OTHER_ORG_ID}/cover.png`,
      });
    });

    it('resolves the primary organization when X-Org-Id is omitted', async () => {
      allowed('MediaRead');
      listOrganizations.mockReturnValue(
        of({ success: { organizations: [{ id: OTHER_ORG_ID }] } }),
      );

      const response = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
      });

      expect(response.body.errors).toBeUndefined();
      expect(presignedGetObject).toHaveBeenCalledWith({
        bucketName: BUCKET,
        objectName: `${OTHER_ORG_ID}/cover.png`,
      });
    });
  });

  describe('validation', () => {
    it('rejects a bucket outside the allowlist', async () => {
      allowed('MediaRead');
      const response = await gql(
        PRESIGNED_GET,
        { input: { bucketName: 'other-bucket', objectName: 'cover.png' } },
        { authorization: token(), orgId: ORG_ID },
      );

      expect(response.body.errors?.[0]?.message).toBe('Bucket is not allowed');
      expect(presignedGetObject).not.toHaveBeenCalled();
    });

    it.each(['../secret', 'folder/cover.png', 'folder\\cover.png', '..', '.', ''])(
      'rejects object name %p',
      async (objectName) => {
        allowed('MediaUpload');
        const response = await gql(
          PRESIGNED_PUT,
          { input: { bucketName: BUCKET, objectName } },
          { authorization: token(), orgId: ORG_ID },
        );

        expect(response.body.errors?.[0]?.message).toBe('Invalid object name');
        expect(presignedPutObject).not.toHaveBeenCalled();
      },
    );

    it('rejects an object name longer than 200 characters', async () => {
      allowed('MediaUpload');
      const response = await gql(
        PRESIGNED_PUT,
        { input: { bucketName: BUCKET, objectName: 'a'.repeat(201) } },
        { authorization: token(), orgId: ORG_ID },
      );

      expect(response.body.errors?.[0]?.message).toBe('Invalid object name');
      expect(presignedPutObject).not.toHaveBeenCalled();
    });

    it('rejects a missing required input before the resolver runs', async () => {
      allowed('MediaRead');
      const response = await gql(`query { presignedGetObject { url } }`, undefined, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toMatch(
        /argument "presignedGetObject"/,
      );
    });
  });

  describe('error mapping', () => {
    it('maps MinIO NoSuchKey errors to a 404 message', async () => {
      allowed('MediaRead');
      presignedGetObject.mockRejectedValueOnce({
        code: 'NoSuchKey',
        message: 'The specified key does not exist.',
      });

      const response = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe(
        'The specified key does not exist.',
      );
    });

    it('maps unknown MinIO errors to a generic 502 message', async () => {
      allowed('MediaUpload');
      presignedPutObject.mockRejectedValueOnce({ code: 'InternalError' });

      const response = await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Unrecognized error!');
    });
  });

  describe('happy paths', () => {
    it('presignedGetObject returns a tenant-scoped URL', async () => {
      allowed('MediaRead');
      const response = await gql(PRESIGNED_GET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.presignedGetObject.url).toBe(
        'https://minio.test/get',
      );
      expect(presignedGetObject).toHaveBeenCalledWith({
        bucketName: BUCKET,
        objectName: `${ORG_ID}/cover.png`,
      });
    });

    it('presignedPutObject returns a tenant-scoped URL', async () => {
      allowed('MediaUpload');
      const response = await gql(PRESIGNED_PUT, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.presignedPutObject.url).toBe(
        'https://minio.test/put',
      );
      expect(presignedPutObject).toHaveBeenCalledWith({
        bucketName: BUCKET,
        objectName: `${ORG_ID}/cover.png`,
      });
    });
  });
});
