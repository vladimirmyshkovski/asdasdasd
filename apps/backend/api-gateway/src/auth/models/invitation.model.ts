import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class InvitationModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => String)
  role: string;

  @Field(() => Date)
  expiresAt: Date;

  @Field(() => Boolean)
  accepted: boolean;
}
