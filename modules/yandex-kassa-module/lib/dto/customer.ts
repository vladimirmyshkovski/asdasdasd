import { IsEmail, IsString } from "class-validator";

export class Customer {
  @IsEmail()
  email?: string;

  @IsString()
  phone?: string;
}
