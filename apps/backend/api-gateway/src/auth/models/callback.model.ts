import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CallbackInput {
  @IsString()
  @Field((type) => String)
  code: string;

  @IsString()
  @Field((type) => String)
  error: string;

  @IsString()
  @Field((type) => String)
  verifier: string;
}

@ObjectType()
export class CallbackOutput {
  @IsString()
  @Field((type) => String)
  auth_token: string;
}
