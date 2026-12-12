import { readFileSync } from 'fs';
import * as grpc from '@grpc/grpc-js';

/**
 * Channel credentials for e2e specs that talk to an internal service.
 *
 * The CI stack runs auth/cms with mTLS and passes `GRPC_TLS_*`; a local
 * plaintext stack sets none, so the same spec works in both.
 */
export function e2eChannelCredentials(): grpc.ChannelCredentials {
  const ca = process.env.GRPC_TLS_CA;
  if (!ca) {
    return grpc.credentials.createInsecure();
  }
  const key = process.env.GRPC_TLS_CLIENT_KEY;
  const cert = process.env.GRPC_TLS_CLIENT_CERT;
  return grpc.credentials.createSsl(
    readFileSync(ca),
    key ? readFileSync(key) : undefined,
    cert ? readFileSync(cert) : undefined,
  );
}
