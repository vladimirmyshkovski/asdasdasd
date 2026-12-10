import { Field, HideField, InputType, ObjectType } from '@nestjs/graphql';
import { Content, MessageContent } from '@proto/cms/cms.interfaces';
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

  /**
   * The album of the version is a link of the content in the database. It is
   * not a part of the API contract — the album is published through `raw` —
   * so the field stays hidden and empty.
   */
  @HideField()
  messages: MessageContent[] = [];
}

@InputType()
export class CreateContentInput implements CreateContentRequest {
  @Field(() => String)
  raw: string;

  @Field(() => String)
  versionId: string;
}
