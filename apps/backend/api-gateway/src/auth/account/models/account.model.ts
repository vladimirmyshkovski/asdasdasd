import { Field, ID, ObjectType } from '@nestjs/graphql';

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
}
