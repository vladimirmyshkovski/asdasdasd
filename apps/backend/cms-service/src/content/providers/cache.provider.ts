import { Inject, Injectable } from '@nestjs/common';
import { gelClient } from '../clients/db.client';
import type {
  CreateContentArgs,
  CreateContentReturns,
  GetContentByIdArgs,
  GetContentByIdReturns,
  UpdateContentByIdArgs,
  UpdateContentByIdReturns,
} from '@apps/backend/cms-service/edgeql/queries';
import { getContentById, updateContentById } from '@apps/backend/cms-service/edgeql/queries';
import type { ContentProvider } from '../types';
import { ContentDatabaseProvider } from './db.provider';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

@Injectable()
export class ContentCacheProvider implements ContentProvider {
  @Inject(CACHE_MANAGER) private readonly cacheManager: Cache;

  constructor(private readonly database: ContentDatabaseProvider) {}

  private generateCacheKey(args: { id: string }) {
    return args.id;
  }

  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    try {
      throw Error('');
    } catch {
      throw Error('');
    }
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    return await updateContentById(gelClient, input);
  }

  async getContentById(
    input: GetContentByIdArgs,
  ): Promise<GetContentByIdReturns> {
    return await getContentById(gelClient, input);
  }
}
