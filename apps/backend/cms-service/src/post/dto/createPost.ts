import { IsString, IsUUID } from 'class-validator';
import { CreatePostArgs, CreatePostReturns } from '../../../edgeql/queries';

// export type CreatePostParamsType = Parameters<typeof createPost>[1];
// export type CreatePostReturnType = Awaited<ReturnType<typeof createPost>>;

export class CreatePostInputDto implements CreatePostArgs {
  // @IsString()
  // symbol: string;

  // @IsString()
  // name: string;

  // @IsString()
  // amount: string;

  // @IsString()
  channel: string;

  // @IsString()
  // externalId: string;

  // @IsString()
  // platform: 'Telegram';

  // @IsString()
  // link: string;

  url: string;
}

export class CreatePostOutputDto implements CreatePostReturns {
  @IsUUID()
  id: string;
}
