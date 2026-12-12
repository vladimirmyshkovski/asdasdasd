import { readFileSync } from "node:fs";
import {
  ChannelCredentials,
  ServerCredentials,
  credentials,
} from "@grpc/grpc-js";

/**
 * TLS/mTLS material for the internal gRPC hop.
 *
 * auth-service and cms-service can terminate TLS and require a client
 * certificate; api-gateway presents one when it talks to them. Everything is
 * file-based so the same code works with compose secrets and k8s mounts.
 */

type Env = NodeJS.ProcessEnv;

function readFile(path: string, name: string): Buffer {
  try {
    return readFileSync(path);
  } catch (error) {
    throw new Error(
      `${name} cannot be read from ${path}: ${(error as Error).message}`,
    );
  }
}

/**
 * Server credentials for a gRPC microservice.
 *
 * - no `GRPC_TLS_CERT`/`GRPC_TLS_KEY` -> plaintext (dev/test) but throws in
 *   production, where the internal hop must be encrypted;
 * - both set -> TLS; a client certificate is required unless
 *   `GRPC_TLS_REQUIRE_CLIENT_CERT=false` (health probes without certs).
 */
export function resolveGrpcServerCredentials(
  env: Env = process.env,
): ServerCredentials | undefined {
  const certPath = env.GRPC_TLS_CERT;
  const keyPath = env.GRPC_TLS_KEY;

  if (!certPath && !keyPath) {
    if (env.NODE_ENV === "production") {
      throw new Error(
        "GRPC_TLS_CERT and GRPC_TLS_KEY are required in production",
      );
    }
    return undefined;
  }
  if (!certPath || !keyPath) {
    throw new Error("GRPC_TLS_CERT and GRPC_TLS_KEY must be set together");
  }

  const requireClientCert = env.GRPC_TLS_REQUIRE_CLIENT_CERT !== "false";
  const caPath = env.GRPC_TLS_CA;
  if (requireClientCert && !caPath) {
    throw new Error(
      "GRPC_TLS_CA is required when GRPC_TLS_REQUIRE_CLIENT_CERT is not false",
    );
  }

  return ServerCredentials.createSsl(
    caPath ? readFile(caPath, "GRPC_TLS_CA") : null,
    [
      {
        // grpc-js names for the PEM pair
        // eslint-disable-next-line @typescript-eslint/naming-convention
        cert_chain: readFile(certPath, "GRPC_TLS_CERT"),
        // eslint-disable-next-line @typescript-eslint/naming-convention
        private_key: readFile(keyPath, "GRPC_TLS_KEY"),
      },
    ],
    requireClientCert,
  );
}

/**
 * Client credentials for api-gateway's auth/cms channels.
 *
 * Off unless `GRPC_TLS_ENABLED=true`. Every service imports the
 * `@kvads/common-module` barrel (which evaluates the client option map), so
 * the production requirement lives in `assertGrpcClientTls`, called by the
 * gateway — the only gRPC client of these services.
 */
export function resolveGrpcClientCredentials(
  env: Env = process.env,
): ChannelCredentials | undefined {
  const enabled = env.GRPC_TLS_ENABLED === "true";

  if (!enabled) {
    return undefined;
  }

  const caPath = env.GRPC_TLS_CA;
  const certPath = env.GRPC_TLS_CLIENT_CERT;
  const keyPath = env.GRPC_TLS_CLIENT_KEY;
  if (!caPath || !certPath || !keyPath) {
    throw new Error(
      "GRPC_TLS_CA, GRPC_TLS_CLIENT_CERT and GRPC_TLS_CLIENT_KEY are required when GRPC_TLS_ENABLED=true",
    );
  }

  return credentials.createSsl(
    readFile(caPath, "GRPC_TLS_CA"),
    readFile(keyPath, "GRPC_TLS_CLIENT_KEY"),
    readFile(certPath, "GRPC_TLS_CLIENT_CERT"),
  );
}

/**
 * Fail the gateway boot when production would talk to auth/cms in plaintext.
 * Kept separate from the resolver because services also import the barrel and
 * must not require client TLS variables.
 */
export function assertGrpcClientTls(env: Env = process.env): void {
  if (env.NODE_ENV === "production" && env.GRPC_TLS_ENABLED !== "true") {
    throw new Error("GRPC_TLS_ENABLED must be true in production");
  }
}
