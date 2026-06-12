import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsString } from 'class-validator';

@ObjectType()
export class AuthModel {
  token: string;
}

@InputType()
export class SignInInput {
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
export class SignInOutput extends AuthModel {}
