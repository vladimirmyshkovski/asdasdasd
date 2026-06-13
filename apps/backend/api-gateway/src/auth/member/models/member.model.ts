import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class MemberModel {
  @Field(() => ID)
  accountId: string;

  @Field(() => String)
  email: string;

  @Field(() => String)
  role: string;

  @Field(() => Date)
  joinedAt: Date;
}
