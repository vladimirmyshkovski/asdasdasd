import { join } from 'path';
import { CMS_PACKAGE_NAME } from '@kvads/proto/dist/target/cms/content/content.pb';
export * from './client.options';

export const options = {
  url: 'localhost:4002' as const,
  package: CMS_PACKAGE_NAME as string,
  protoPath: [
    join(
      __dirname,
      '../../../node_modules/@kvads/proto/src/source/proto/cms/content.proto',
    ),
    join(
      __dirname,
      '../../../node_modules/@kvads/proto/src/source/proto/cms/publication.proto',
    ),
    join(
      __dirname,
      '../../../node_modules/@kvads/proto/src/source/proto/cms/plan.proto',
    ),
    join(
      __dirname,
      '../../../node_modules/@kvads/proto/src/source/proto/cms/order.proto',
    ),
  ] as string[],
} as const;
