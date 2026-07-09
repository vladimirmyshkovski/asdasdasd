import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class OrganizationModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => Date)
  createdAt: Date;
}

@InputType()
export class CreateOrganizationInput {
  @Field(() => String)
  name: string;

  @Field(() => String, { nullable: true })
  description?: string;
}

@InputType()
export class UpdateOrganizationInput {
  @Field(() => ID)
  id: string;

  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => String, { nullable: true })
  description?: string;
}

@ObjectType()
export class SoftDeleteOrganizationResult {
  @Field(() => ID)
  organizationId: string;

  @Field(() => String)
  deletedAt: string;
}

@ObjectType()
export class LeaveOrganizationResult {
  @Field(() => ID)
  organizationId: string;

  @Field(() => Boolean)
  wasOwner: boolean;

  @Field(() => Boolean)
  organizationDeleted: boolean;
}
