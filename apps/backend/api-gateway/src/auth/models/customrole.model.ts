import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class CustomRoleModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => [String])
  permissions: string[];
}
