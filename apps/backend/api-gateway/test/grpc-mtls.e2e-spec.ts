import { readFileSync } from 'fs';
import { join } from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';

const AUTH_URL = process.env.AUTH_GRPC_URL || 'localhost:4001';
const CMS_URL = process.env.CMS_GRPC_URL || 'localhost:4002';
const PROTO_PATH = join(
  __dirname,
  '../../auth-service/proto/health.proto',
);
// Inside the compose stack the certs live at /certs; CI sets host paths.
const CA_PATH = process.env.GRPC_TLS_CA || '/certs/ca.crt';
const CLIENT_CERT_PATH =
  process.env.GRPC_TLS_CLIENT_CERT || '/certs/client.crt';
const CLIENT_KEY_PATH = process.env.GRPC_TLS_CLIENT_KEY || '/certs/client.key';

interface HealthClient extends grpc.Client {
  Check(
    request: { service: string },
    callback: (
      error: grpc.ServiceError | null,
      value: { status: string },
    ) => void,
  ): void;
}

function healthClient(url: string, credentials: grpc.ChannelCredentials): HealthClient {
  const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  const proto = grpc.loadPackageDefinition(packageDefinition) as unknown as {
    grpc: {
      health: {
        v1: {
          Health: new (
            address: string,
            credentials: grpc.ChannelCredentials,
          ) => HealthClient;
        };
      };
    };
  };
  return new proto.grpc.health.v1.Health(url, credentials);
}

function check(client: HealthClient): Promise<{ status: string }> {
  return new Promise((resolve, reject) => {
    client.Check({ service: '' }, (error, value) =>
      error ? reject(error) : resolve(value),
    );
  });
}

describe('gRPC mTLS on the internal auth/cms hops (e2e)', () => {
  const plaintextAuth = healthClient(AUTH_URL, grpc.credentials.createInsecure());
  const plaintextCms = healthClient(CMS_URL, grpc.credentials.createInsecure());
  const tlsNoCert = healthClient(
    AUTH_URL,
    grpc.credentials.createSsl(readFileSync(CA_PATH)),
  );

  function tlsClient(url: string): HealthClient {
    return healthClient(
      url,
      grpc.credentials.createSsl(
        readFileSync(CA_PATH),
        readFileSync(CLIENT_KEY_PATH),
        readFileSync(CLIENT_CERT_PATH),
      ),
    );
  }

  afterAll(() => {
    plaintextAuth.close();
    plaintextCms.close();
    tlsNoCert.close();
  });

  it('rejects a plaintext client on the auth port', async () => {
    await expect(check(plaintextAuth)).rejects.toMatchObject({
      code: grpc.status.UNAVAILABLE,
    });
  });

  it('rejects a plaintext client on the cms port', async () => {
    await expect(check(plaintextCms)).rejects.toMatchObject({
      code: grpc.status.UNAVAILABLE,
    });
  });

  it('rejects a TLS client without a client certificate', async () => {
    await expect(check(tlsNoCert)).rejects.toMatchObject({
      code: grpc.status.UNAVAILABLE,
    });
  });

  it('accepts a TLS client with the gateway certificate on auth', async () => {
    const client = tlsClient(AUTH_URL);
    try {
      await expect(check(client)).resolves.toMatchObject({ status: 'SERVING' });
    } finally {
      client.close();
    }
  });

  it('accepts a TLS client with the gateway certificate on cms', async () => {
    const client = tlsClient(CMS_URL);
    try {
      await expect(check(client)).resolves.toMatchObject({ status: 'SERVING' });
    } finally {
      client.close();
    }
  });
});
