import { Field, InputType, ObjectType } from '@nestjs/graphql';

@InputType()
export class PresignedPutObjectInput {
  @Field((type) => String)
  account: string;

  @Field((type) => String)
  bucketName: string;

  @Field((type) => String)
  objectName: string;
}

@InputType()
export class PresignedGetObjectInput extends PresignedPutObjectInput {}

@ObjectType()
export class PresignedUrl {
  @Field((type) => String)
  url: string;
}
