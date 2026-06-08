import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CustomRoleModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => [String])
  permissions: string[];
}

@InputType()
export class CreateRoleInput {
  @Field(() => String)
  name: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => [String], { nullable: true })
  permissions?: string[];
}

@InputType()
export class UpdateRoleInput {
  @Field(() => ID)
  id: string;

  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => [String], { nullable: true })
  permissions?: string[];
}
