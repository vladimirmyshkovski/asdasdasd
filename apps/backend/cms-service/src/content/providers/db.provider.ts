import { Injectable } from '@nestjs/common';
import { edgedbClient } from '../clients/db.client';
import type {
  CreateContentArgs,
  CreateContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  IsContentDeletedByIdArgs,
  IsContentDeletedByIdReturns,
  SwitchIsDeletedContentByIdArgs,
  SwitchIsDeletedContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '../../../edgeql/queries';
import {
  createContent,
  getContentById,
  updateContentById,
  isContentDeletedById,
  switchIsDeletedContentById,
} from '../../../edgeql/queries';
import { ContentProvider } from '../types';

@Injectable()
export class ContentDatabaseProvider implements ContentProvider {
  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    return await createContent(edgedbClient, input);
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    return await updateContentById(edgedbClient, input);
  }

  async getContentById(
    input: GetContentByIdArgs,
  ): Promise<GetContentByIdReturns> {
    return await getContentById(edgedbClient, input);
  }

  async switchIsDeletedContentById(
    input: SwitchIsDeletedContentByIdArgs,
  ): Promise<SwitchIsDeletedContentByIdReturns> {
    // const result = await this.isContentDeletedById({ id: input.id });
    // if (!result || result.isDeleted) throw new Error('DOES_NOT_EXIST');

    return await switchIsDeletedContentById(
      edgedbClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }

  async isContentDeletedById(
    input: IsContentDeletedByIdArgs,
  ): Promise<IsContentDeletedByIdReturns> {
    return await isContentDeletedById(
      edgedbClient.withGlobals({
        'base::enableSoftDeliting': false,
      }),
      input,
    );
  }
}
