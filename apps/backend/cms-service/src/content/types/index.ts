import type {
  CreateContentArgs,
  CreateContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '@apps/backend/cms-service/edgeql/queries';

export interface ContentProvider {
  createContent(payload: CreateContentArgs): Promise<CreateContentReturns>;
  getContentById(payload: GetContentByIdArgs): Promise<GetContentByIdReturns>;
  updateContentById(
    payload: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns>;
}
