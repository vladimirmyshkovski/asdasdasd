import { Field, ID, ObjectType } from '@nestjs/graphql';

@ObjectType()
export class ApiKeyModel {
  @Field(() => ID)
  id: string;

  @Field(() => String)
  name: string;

  @Field(() => String, {
    nullable: true,
    description: 'Plaintext key returned ONLY on creation',
  })
  key?: string;

  @Field(() => String)
  keyPrefix: string;

  @Field(() => String)
  organizationId: string;

  @Field(() => Boolean)
  isActive: boolean;

  @Field(() => Date)
  createdAt: Date;

  @Field(() => Date, { nullable: true })
  lastUsedAt?: Date;

  @Field(() => Date, { nullable: true })
  expiresAt?: Date;
}
