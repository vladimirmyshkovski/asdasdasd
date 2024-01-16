import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import {
  createPost,
  CreatePostArgs,
  CreatePostReturns,
  getPostById,
  GetPostByIdArgs,
  GetPostByIdReturns,
  updatePostById,
  UpdatePostByIdArgs,
  UpdatePostByIdReturns,
} from '@apps/backend/cms-service/edgeql/queries';

@Injectable()
export class PostDatabaseProvider {
  constructor(private readonly $edgedb: EdgeDBService) {}

  async createPost(args: CreatePostArgs): Promise<CreatePostReturns> {
    return createPost(this.$edgedb.client, args);
  }

  async getPostById(args: GetPostByIdArgs): Promise<GetPostByIdReturns> {
    return getPostById(this.$edgedb.client, args);
  }

  async updatePostById(
    args: UpdatePostByIdArgs,
  ): Promise<UpdatePostByIdReturns> {
    return updatePostById(this.$edgedb.client, args);
  }
}
