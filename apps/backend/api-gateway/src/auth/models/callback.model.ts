import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType()
export class CallbackInput {
  @IsString()
  @Field((_type) => String)
  code: string;

  @IsString()
  @Field((_type) => String)
  error: string;

  @IsString()
  @Field((_type) => String)
  verifier: string;
}

@ObjectType()
export class CallbackOutput {
  @IsString()
  @Field((_type) => String)
  auth_token: string;
}
