import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class MemberInfo {
  @Field(() => ID)
  accountId: string;

  @Field(() => String)
  role: string;

  @Field(() => Date)
  joinedAt: Date;
}
