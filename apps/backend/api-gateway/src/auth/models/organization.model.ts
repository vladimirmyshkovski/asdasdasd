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

@ObjectType()
export class OrganizationModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => [MemberInfo])
  members: MemberInfo[];
}
