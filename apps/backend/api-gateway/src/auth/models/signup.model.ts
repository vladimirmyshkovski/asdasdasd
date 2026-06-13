import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsString } from 'class-validator';

@InputType()
export class SignUpInput {
  @IsEmail()
  @Field((_type) => String)
  email: string;

  @IsString()
  @Field((_type) => String)
  password: string;

  @IsString()
  @Field((_type) => String)
  provider: string;
}

@ObjectType()
export class SignUpOutput {
  @IsString()
  @Field((_type) => String)
  verifier: string;
}
