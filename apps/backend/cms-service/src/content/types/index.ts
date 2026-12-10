import type { Executor } from 'gel';
import type {
  CreateContentArgs,
  CreateContentReturns,
  CreateMessageContentArgs,
  CreateMessageContentReturns,
  GetMessageContentByContentIdArgs,
  GetMessageContentByContentIdReturns,
  LinkMessageContentArgs,
  LinkMessageContentReturns,
} from '../../../edgeql/queries';
import type {
  GetContentByIdArgs,
  GetContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '../../../edgeql/queries';

export interface ContentProvider {
  createContent(
    payload: CreateContentArgs,
    executor?: Executor,
  ): Promise<CreateContentReturns>;
  getContentById(payload: GetContentByIdArgs): Promise<GetContentByIdReturns>;
  updateContentById(
    payload: UpdateContentByIdArgs,
    executor?: Executor,
  ): Promise<UpdateContentByIdReturns>;
  getMessageContentByContentId(
    payload: GetMessageContentByContentIdArgs,
  ): Promise<GetMessageContentByContentIdReturns>;
  createMessageContent(
    payload: CreateMessageContentArgs,
    executor?: Executor,
  ): Promise<CreateMessageContentReturns>;
  linkMessageContent(
    payload: LinkMessageContentArgs,
    executor?: Executor,
  ): Promise<LinkMessageContentReturns>;
}
