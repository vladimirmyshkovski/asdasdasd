import { Field, InputType, ObjectType } from '@nestjs/graphql';

@InputType()
export class PresignedPutObjectInput {
  @Field((_type) => String)
  bucketName: string;

  @Field((_type) => String)
  objectName: string;
}

@InputType()
export class PresignedGetObjectInput extends PresignedPutObjectInput {}

@ObjectType()
export class PresignedUrl {
  @Field((_type) => String)
  url: string;
}
