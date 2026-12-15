import { Field, ID, InputType, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class TelegramBotModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  organizationId: string;
}

@InputType()
export class CreateTelegramBotInput {
  @Field(() => String)
  organizationId: string;

  @Field(() => String)
  name: string;

  @Field(() => String)
  token: string;
}

@InputType()
export class UpdateTelegramBotInput {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => String, { nullable: true })
  name?: string;

  /** Optional: absent or empty keeps the stored token. */
  @Field(() => String, { nullable: true })
  token?: string;
}
