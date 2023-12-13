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

@Injectable()
export class ContentDatabaseProvider {
  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    return await createContent(edgedbClient, input);
  }

  async updateByIdContent(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    return await updateContentById(edgedbClient, input);
  }

  async getContent(input: GetContentByIdArgs): Promise<GetContentByIdReturns> {
    return await getContentById(edgedbClient, input);
  }
}
