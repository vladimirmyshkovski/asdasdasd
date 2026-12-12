import { join } from 'path';
import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import { e2eChannelCredentials } from '../helpers';

const GRPC_URL = process.env.CMS_GRPC_URL || 'localhost:4002';
const PROTO_PATH = join(
  __dirname,
  '../../../../../apps/backend/cms-service/proto/health.proto',
);

interface HealthCheckResponse {
  status: string;
}

describe('CMS gRPC health (e2e)', () => {
  let client: grpc.Client;

  beforeAll(() => {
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
            ) => grpc.Client;
          };
        };
      };
    };
    client = new proto.grpc.health.v1.Health(
      GRPC_URL,
      e2eChannelCredentials(),
    );
  });

  afterAll(() => {
    client?.close();
  });

  it('returns SERVING from grpc.health.v1.Health/Check', async () => {
    const response = await new Promise<HealthCheckResponse>((resolve, reject) => {
      (
        client as unknown as {
          Check(
            request: { service: string },
            callback: (
              error: grpc.ServiceError | null,
              value: HealthCheckResponse,
            ) => void,
          ): void;
        }
      ).Check({ service: '' }, (error, value) => {
        if (error) reject(error);
        else resolve(value);
      });
    });

    expect(response.status).toBe('SERVING');
  });
});
