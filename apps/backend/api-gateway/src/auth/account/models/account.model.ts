import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class AccountMembershipModel {
  @Field(() => ID)
  organizationId: string;

  @Field(() => String)
  organizationName: string;

  @Field(() => ID)
  roleId: string;

  @Field(() => String)
  roleName: string;

  @Field(() => [String])
  permissions: string[];
}

@ObjectType()
export class AccountModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => String, { nullable: true })
  avatarUrl?: string;

  @Field(() => [AccountMembershipModel])
  memberships: AccountMembershipModel[];
}
