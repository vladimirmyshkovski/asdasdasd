import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Content } from '@proto/cms/cms.interfaces';
import { CreateContentRequest } from '@proto/cms/content/content.pb';

@ObjectType()
export class ContentModel implements Content {
  organizationId: string;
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
