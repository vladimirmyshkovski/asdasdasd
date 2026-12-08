import { Inject, Injectable } from '@nestjs/common';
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
import type { ContentProvider } from '../types';
import { ContentDatabaseProvider } from './db.provider';
import { Cache } from 'cache-manager';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

const CACHE_KEY_PREFIX = 'content';

@Injectable()
export class ContentCacheProvider implements ContentProvider {
  @Inject(CACHE_MANAGER) private readonly cacheManager: Cache;

  constructor(private readonly database: ContentDatabaseProvider) {}

  private generateCacheKey(args: { id: string }): string {
    return `${CACHE_KEY_PREFIX}:${args.id}`;
  }

  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    return await this.database.createContent(input);
  }

  async updateContentById(
    input: UpdateContentByIdArgs,
  ): Promise<UpdateContentByIdReturns> {
    const result = await this.database.updateContentById(input);
    await this.cacheManager.del(this.generateCacheKey({ id: input.id }));
    return result;
  }

  async getContentById(
    input: GetContentByIdArgs,
  ): Promise<GetContentByIdReturns> {
    const key = this.generateCacheKey(input);
    const cached = await this.cacheManager.get<GetContentByIdReturns>(key);
    if (cached !== undefined && cached !== null) {
      return cached;
    }
    const result = await this.database.getContentById(input);
    await this.cacheManager.set(key, result);
    return result;
  }

  async getMessageContentByContentId(
    input: GetMessageContentByContentIdArgs,
  ): Promise<GetMessageContentByContentIdReturns> {
    return await this.database.getMessageContentByContentId(input);
  }

  async createMessageContent(
    input: CreateMessageContentArgs,
  ): Promise<CreateMessageContentReturns> {
    return await this.database.createMessageContent(input);
  }

  async linkMessageContent(
    input: LinkMessageContentArgs,
  ): Promise<LinkMessageContentReturns> {
    return await this.database.linkMessageContent(input);
  }
}
