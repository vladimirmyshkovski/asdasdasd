import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class InvitationModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => ID)
  roleId: string;

  @Field(() => Boolean)
  accepted: boolean;

  @Field(() => Date)
  expiresAt: Date;

  /** The invite link token; only the create and by-id lookups return it. */
  @Field(() => String, { nullable: true })
  token?: string;
}

@InputType()
export class CreateInvitationInput {
  @Field(() => String)
  email: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => String, { nullable: true })
  roleId?: string;
}
