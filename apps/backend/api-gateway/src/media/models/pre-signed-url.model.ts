import { Field, InputType, ObjectType } from '@nestjs/graphql';

@InputType()
export class GetPresignedUrlInput {
  @Field((type) => String)
  account: string;

  @Field((type) => String)
  bucketName: string;

  @Field((type) => String)
  objectName: string;
}

@ObjectType()
export class PresignedUrl {
  @Field((type) => String)
  url: string;
}
