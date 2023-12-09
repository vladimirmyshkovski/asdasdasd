import { Injectable } from '@nestjs/common';
import { EdgeDBService } from '@kvads/edgedb-module';
import type {
  CreateContentArgs,
  CreateContentReturns,
} from '../../edgeql/queries';
import { createContent } from '../../edgeql/queries';

@Injectable()
export class ContentService {
  constructor(private readonly $edgedb: EdgeDBService) {}
  async createContent(input: CreateContentArgs): Promise<CreateContentReturns> {
    return await createContent(this.$edgedb.client, input);
  }
}
