import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { IsEmail, IsString } from 'class-validator';

@ObjectType()
export class AuthModel {
  token: string;
}

@InputType()
export class SignInInput {
  @IsEmail()
  @Field((type) => String)
  email: string;

  @IsString()
  @Field((type) => String!)
  password: string;

  @IsString()
  @Field((type) => String!)
  provider: string;
}

@ObjectType()
export class SignInOutput extends AuthModel {}
