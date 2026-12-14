import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class MemberModel {
  @Field(() => ID)
  id: string;

  @Field(() => ID)
  accountId: string;

  @Field(() => String)
  email: string;

  @Field(() => ID)
  roleId: string;

  @Field(() => String)
  roleName: string;

  @Field(() => Date)
  joinedAt: Date;
}
