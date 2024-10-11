import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Content } from '@kvads/proto/dist/target/cms/cms.interfaces';
import { CreateContentRequest } from '@kvads/proto/dist/target/cms/content/content.pb';

@ObjectType()
export class ContentModel implements Content {
  @Field(() => String)
  id: string;

  @Field(() => String)
  raw: string;

  @Field(() => String)
  versionId: string;

  @Field(() => Date, { nullable: true })
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  updatedAt: Date;

  @Field(() => Date, { nullable: true })
  isDeleted: boolean;
}

@InputType()
export class CreateContentInput implements CreateContentRequest {
  @Field(() => String)
  raw: string;

  @Field(() => String)
  versionId: string;
}
