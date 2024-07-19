import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Content } from '../../cms.interfaces';
import { CreateContentRequest } from '@kvads/proto/dist/target/cms/content.pb';

@ObjectType()
export class ContentModel implements Content {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  raw: string;

  @Field((type) => String)
  versionId: string;

  @Field((type) => Date)
  createdAt: Date;

  @Field((type) => Date)
  updatedAt: Date;

  @Field((type) => Boolean)
  isDeleted: boolean;
}

@InputType()
export class CreateContentInput implements CreateContentRequest {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  raw: string;

  @Field((type) => String)
  versionId: string;
}
