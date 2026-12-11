export declare class CreatePublicationRequestDto {
  organizationId?: string;

  planId: string;
  contentId: string;
  channelId: string | undefined;
  postId: string | undefined;
  startDate?: string;
  endDate?: string;
  status?: 'Archived' | 'Created' | 'Planned' | 'Published';
}
export declare class CreatePublicationInputDto {
  organizationId: string;
  planId: string;
  contentId: string;
  channelId: string | undefined;
  postId: string | undefined;
  startDate?: string;
  endDate?: string;
  status?: 'Archived' | 'Created' | 'Planned' | 'Published';
}
