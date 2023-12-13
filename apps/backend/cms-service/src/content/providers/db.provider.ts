import { Injectable } from '@nestjs/common';
import { edgedbClient } from '../clients/db.client';
import type {
  CreateContentArgs,
  CreateContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '../../../edgeql/queries';
import {
  createContent,
  getContentById,
  updateContentById,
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
}
