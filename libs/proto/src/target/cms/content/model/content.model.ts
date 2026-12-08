import { Field, InputType, ObjectType } from "@nestjs/graphql";
import type { Content } from "../../cms.interfaces";
import { CreateContentRequest } from "../content.pb";

@ObjectType()
export class ContentModel implements Omit<Content, "messages"> {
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
