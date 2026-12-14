import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class TeamMemberModel {
  @Field(() => ID)
  accountId: string;

  @Field(() => String)
  role: string;

  @Field(() => Date)
  joinedAt: Date;
}

@ObjectType()
export class TeamModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  slug: string;

  @Field(() => Boolean)
  isPublic: boolean;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => [TeamMemberModel], { nullable: true })
  members?: TeamMemberModel[];
}

@InputType()
export class CreateTeamInput {
  @Field(() => String)
  name: string;

  @Field(() => ID)
  organizationId: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true })
  slug?: string;

  @Field(() => Boolean, { nullable: true })
  isPublic?: boolean;
}

@InputType()
export class UpdateTeamInput {
  @Field(() => ID)
  id: string;

  @Field(() => String, { nullable: true })
  name?: string;

  @Field(() => String, { nullable: true })
  slug?: string;

  @Field(() => Boolean, { nullable: true })
  isPublic?: boolean;
}

@InputType()
export class AddMemberToTeamInput {
  @Field(() => ID)
  teamId: string;

  @Field(() => ID)
  memberId: string;

  @Field(() => String, { nullable: true })
  role?: string;
}
