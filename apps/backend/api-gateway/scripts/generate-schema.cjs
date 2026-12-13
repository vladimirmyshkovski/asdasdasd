#!/usr/bin/env node
/**
 * Regenerate src/schema.gql from the code-first gateway.
 *
 * `main.ts` only writes the file on a production boot, which also requires
 * TLS material and a listening port. This script boots the module, lets Nest
 * build the schema and exits — no HTTP server, no gRPC connections.
 *
 * Run after `nest build` (it requires dist/): `pnpm --filter
 * @kvads/api-gateway schema:generate`.
 */
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');
const { NestFactory } = require('@nestjs/core');
const { GraphQLSchemaHost } = require('@nestjs/graphql');
const { printSchema } = require('graphql');

const HEADER = `# ------------------------------------------------------
# THIS FILE WAS AUTOMATICALLY GENERATED (DO NOT MODIFY)
# ------------------------------------------------------

`;

async function main() {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const { AppModule } = require('../dist/app.module');
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();
  const { schema } = app.get(GraphQLSchemaHost);
  writeFileSync(
    join(__dirname, '..', 'src', 'schema.gql'),
    HEADER + printSchema(schema),
  );
  await app.close();
  console.log('src/schema.gql written');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
