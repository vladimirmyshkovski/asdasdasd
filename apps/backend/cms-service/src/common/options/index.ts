import { CMS_PACKAGE_NAME } from '@kvads/proto/dist/target/cms/publication.pb';

export const options = {
  url: 'localhost:4003',
  package: CMS_PACKAGE_NAME,
  protoPath: [
    '../../../proto/cms/publication.proto',
    '../../../proto/cms/plan.proto',
    '../../../proto/cms/post.proto',
    '../../../proto/cms/content.proto',
  ],
};
