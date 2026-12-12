import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Throwaway self-signed pair: createSsl parses PEM, so a real pair is required.
const FIXTURES = join(__dirname, "__fixtures__");
import {
  assertGrpcClientTls,
  resolveGrpcClientCredentials,
  resolveGrpcServerCredentials,
} from "./tls";

describe("resolveGrpcServerCredentials", () => {
  let dir: string;
  let cert: string;
  let key: string;
  let ca: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "grpc-tls-"));
    cert = join(dir, "server.crt");
    key = join(dir, "server.key");
    ca = join(dir, "ca.crt");
    writeFileSync(cert, "dummy-cert");
    writeFileSync(key, "dummy-key");
    writeFileSync(ca, "dummy-ca");
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("returns undefined outside production without TLS env", () => {
    expect(resolveGrpcServerCredentials({ NODE_ENV: "test" })).toBeUndefined();
  });

  it("throws in production without TLS env", () => {
    expect(() =>
      resolveGrpcServerCredentials({ NODE_ENV: "production" }),
    ).toThrow("GRPC_TLS_CERT and GRPC_TLS_KEY are required in production");
  });

  it("throws when only one of cert/key is set", () => {
    expect(() =>
      resolveGrpcServerCredentials({ NODE_ENV: "test", GRPC_TLS_CERT: cert }),
    ).toThrow("must be set together");
  });

  it("throws when client certs are required but the CA is missing", () => {
    expect(() =>
      resolveGrpcServerCredentials({
        NODE_ENV: "test",
        GRPC_TLS_CERT: cert,
        GRPC_TLS_KEY: key,
      }),
    ).toThrow("GRPC_TLS_CA is required");
  });

  it("throws when a configured file does not exist", () => {
    expect(() =>
      resolveGrpcServerCredentials({
        NODE_ENV: "test",
        GRPC_TLS_CERT: cert,
        GRPC_TLS_KEY: join(dir, "missing.key"),
        GRPC_TLS_CA: ca,
      }),
    ).toThrow("GRPC_TLS_KEY cannot be read");
  });

  it("builds credentials when the files exist", () => {
    const credentials = resolveGrpcServerCredentials({
      NODE_ENV: "test",
      GRPC_TLS_CERT: cert,
      GRPC_TLS_KEY: key,
      GRPC_TLS_CA: ca,
    });
    expect(credentials).toBeDefined();
  });

  it("allows a CA-less server when client certs are explicitly off", () => {
    const credentials = resolveGrpcServerCredentials({
      NODE_ENV: "test",
      GRPC_TLS_CERT: cert,
      GRPC_TLS_KEY: key,
      GRPC_TLS_REQUIRE_CLIENT_CERT: "false",
    });
    expect(credentials).toBeDefined();
  });
});

describe("resolveGrpcClientCredentials", () => {
  let dir: string;
  let cert: string;
  let key: string;
  let ca: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), "grpc-tls-client-"));
    cert = join(dir, "client.crt");
    key = join(dir, "client.key");
    ca = join(dir, "ca.crt");
    writeFileSync(cert, "dummy-cert");
    writeFileSync(key, "dummy-key");
    writeFileSync(ca, "dummy-ca");
  });

  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
  });

  it("is off outside production unless enabled", () => {
    expect(resolveGrpcClientCredentials({ NODE_ENV: "test" })).toBeUndefined();
  });

  it("stays off in production when not enabled (services import the barrel)", () => {
    expect(
      resolveGrpcClientCredentials({ NODE_ENV: "production" }),
    ).toBeUndefined();
  });

  it("throws when enabled without the client material", () => {
    expect(() =>
      resolveGrpcClientCredentials({
        NODE_ENV: "test",
        GRPC_TLS_ENABLED: "true",
        GRPC_TLS_CA: ca,
      }),
    ).toThrow("GRPC_TLS_CA, GRPC_TLS_CLIENT_CERT and GRPC_TLS_CLIENT_KEY");
  });

  it("builds credentials when enabled and the files exist", () => {
    // createSsl parses the PEM, so this case needs a real self-signed pair.
    const credentials = resolveGrpcClientCredentials({
      NODE_ENV: "test",
      GRPC_TLS_ENABLED: "true",
      GRPC_TLS_CA: join(FIXTURES, "client.crt"),
      GRPC_TLS_CLIENT_CERT: join(FIXTURES, "client.crt"),
      GRPC_TLS_CLIENT_KEY: join(FIXTURES, "client.key"),
    });
    expect(credentials).toBeDefined();
  });
});

describe("assertGrpcClientTls", () => {
  it("passes outside production", () => {
    expect(() => assertGrpcClientTls({ NODE_ENV: "test" })).not.toThrow();
  });

  it("throws in production without GRPC_TLS_ENABLED=true", () => {
    expect(() => assertGrpcClientTls({ NODE_ENV: "production" })).toThrow(
      "GRPC_TLS_ENABLED must be true in production",
    );
    expect(() =>
      assertGrpcClientTls({
        NODE_ENV: "production",
        GRPC_TLS_ENABLED: "false",
      }),
    ).toThrow("GRPC_TLS_ENABLED must be true in production");
  });

  it("passes in production when enabled", () => {
    expect(() =>
      assertGrpcClientTls({ NODE_ENV: "production", GRPC_TLS_ENABLED: "true" }),
    ).not.toThrow();
  });
});
