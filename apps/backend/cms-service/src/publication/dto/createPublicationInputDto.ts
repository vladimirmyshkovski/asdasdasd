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
  /**
   * True for publications created by the telegram auto-import. Such a
   * publication was produced by a new message (or album) of a channel with
   * auto-import enabled. It stays fully editable and deletable.
   */
  autoImported?: boolean;
}
