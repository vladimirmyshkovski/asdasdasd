import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class InvitationModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  email: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => String)
  role: string;

  @Field(() => String)
  status: string;

  @Field(() => Date)
  expiresAt: Date;

  @Field(() => Date)
  createdAt: Date;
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
