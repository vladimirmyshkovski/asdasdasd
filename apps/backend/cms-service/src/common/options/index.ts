import { CMS_PACKAGE_NAME } from '../../publication';

export const options = {
  url: 'localhost:4003',
  package: CMS_PACKAGE_NAME,
  protoPath: [
    '../../../libs/proto/cms/publication.proto',
    '../../../libs/proto/cms/plan.proto',
    '../../../libs/proto/cms/content.proto',
  ],
};
