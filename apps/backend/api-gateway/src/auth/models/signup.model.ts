import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import { AuthModel } from './signin.model';
import { IsEmail, IsString } from 'class-validator';

@InputType()
export class SignUpInput {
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
export class SignUpOutput {
  @IsString()
  @Field((type) => String!)
  verifier: string;
}
