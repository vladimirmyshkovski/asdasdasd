import { UpdatePublicationByIdRequest } from '@kvads/proto/dist/target/cms/publication/publication.pb';
import { PublicationStatus } from '@kvads/proto/dist/target/cms/cms.interfaces';

export declare class UpdatePublicationByIdRequestDto
  implements UpdatePublicationByIdRequest
{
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
  id: string;
  channelId: string;
  contentId: string;
  planId: string;
  postId?: string;
  startDate: string;
  endDate: string;
  status: PublicationStatus;
}
