import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import type { Content } from '@kvads/proto/dist/target/cms/cms.interfaces';
import { CreateContentRequest } from '@kvads/proto/dist/target/cms/content/content.pb';

@ObjectType()
export class ContentModel implements Content {
  @Field((type) => String)
  id: string;

  @Field((type) => String)
  raw: string;

  @Field((type) => String)
  versionId: string;

  @Field((type) => Date, { nullable: true })
  createdAt: Date;

  @Field((type) => Date, { nullable: true })
  updatedAt: Date;

  @Field((type) => Date, { nullable: true })
  isDeleted: boolean;
}

@InputType()
export class CreateContentInput implements CreateContentRequest {
  @Field((type) => String)
  raw: string;

  @Field((type) => String)
  versionId: string;
}
