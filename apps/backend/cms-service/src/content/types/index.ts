import type {
  CreateContentArgs,
  CreateContentReturns,
  CreateMessageContentArgs,
  CreateMessageContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  GetMessageContentByContentIdArgs,
  GetMessageContentByContentIdReturns,
  LinkMessageContentArgs,
  LinkMessageContentReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '../../../edgeql/queries';

export interface ContentProvider {
  createContent(payload: CreateContentArgs): Promise<CreateContentReturns>;
  getContentById(payload: GetContentByIdArgs): Promise<GetContentByIdReturns>;
  updateContentById(
    payload: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns>;
  getMessageContentByContentId(
    payload: GetMessageContentByContentIdArgs,
  ): Promise<GetMessageContentByContentIdReturns>;
  createMessageContent(
    payload: CreateMessageContentArgs,
  ): Promise<CreateMessageContentReturns>;
  linkMessageContent(
    payload: LinkMessageContentArgs,
  ): Promise<LinkMessageContentReturns>;
}
