export function resolveGrpcUrl(env: NodeJS.ProcessEnv = process.env): string {
  const host = env.CMS_SERVICE_HOST ?? env.MESSAGE_SERVICE_HOST ?? '0.0.0.0';
  const port = Number(env.CMS_SERVICE_PORT ?? env.MESSAGE_SERVICE_PORT ?? 4002);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid cms-service gRPC port: ${port}`);
  }
  return `${host}:${port}`;
}
