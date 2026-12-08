import { UpdatePublicationByIdRequest } from '@kvads/proto/target/cms/publication/publication.pb';
import { PublicationStatus } from '@kvads/proto/target/cms/cms.interfaces';

export declare class UpdatePublicationByIdRequestDto implements UpdatePublicationByIdRequest {
  organizationId?: string;

  id: string;
  channelId: string;
  contentId: string;
  planId: string;
  postId?: string;
  status: string;
  startDate: string;
  endDate: string;
}

export declare class UpdatePublicationByIdInputDto {
  organizationId: string;
  id: string;
  channelId: string;
  contentId: string;
  planId: string;
  postId?: string;
  startDate: string;
  endDate: string;
  status: PublicationStatus;
}
