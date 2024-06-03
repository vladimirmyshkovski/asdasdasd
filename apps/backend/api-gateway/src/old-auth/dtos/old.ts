import {
  IsEmail,
  IsNotEmpty,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

const createUserByEmailAndPassword = async (
  client: any,
  args: {
    email: string;
    password: string;
  },
): Promise<{
  id: string;
}> => {
  return new Promise((resolve) => resolve({ id: '' }));
};

export type CreateUserByEmailAndPasswordParamsType = Parameters<
  typeof createUserByEmailAndPassword
>[1];
export type CreateUserByEmailAndPasswordReturnType = Awaited<
  ReturnType<typeof createUserByEmailAndPassword>
>;

export class CreateUserByEmailAndPasswordInputDto
  implements CreateUserByEmailAndPasswordParamsType
{
  @IsString()
  @IsNotEmpty()
  password: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class CreateUserByEmailAndPasswordOutputDto
  implements CreateUserByEmailAndPasswordReturnType
{
  @IsUUID()
  @IsNotEmpty()
  id: string;
}

export class JWTOutputDto {
  @IsString()
  accessToken: string;

  @IsString()
  refreshToken: string;
  // user: SignUpOutputDto;
}

export class SignInInputDto extends CreateUserByEmailAndPasswordInputDto {}
export class SignInOutputDto extends JWTOutputDto {}
export class SignUpInputDto extends CreateUserByEmailAndPasswordInputDto {}
export class SignUpOutputDto extends CreateUserByEmailAndPasswordOutputDto {}

export class EmailInputDto {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  email: string;
}

export class SigninInputDto {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
  qrcode?: string;
}

export class SignupInputDto extends EmailInputDto {
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

  firstname?: string;
  lastname?: string;
}

export class SigninOrSignupInputDto {
  @ApiProperty()
  @IsEmail()
  email?: string;

  @ApiProperty()
  @IsString()
  phone?: string;
}

export class VerifyCodeInputDto extends EmailInputDto {
  @ApiProperty()
  @MinLength(6)
  @MaxLength(6)
  code: string;

  @ApiProperty()
  qrcode?: string;
}

export class VerifySignatureInputDto {
  @ApiProperty()
  @IsNotEmpty()
  signature: string;

  @ApiProperty()
  @IsNotEmpty()
  code: string;
}

export interface JWTInputDto {
  userId: string;
  /**
   * Issued at
   */
  iat: number;
  /**
   * Expiration time
   */
  exp: number;
}

export class UserProfileDto {
  @ApiProperty()
  firstname: string;

  @ApiProperty()
  lastname: string;

  @ApiProperty()
  bio: string;

  @ApiProperty()
  avatar: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  nonce: string;

  @ApiProperty()
  role: string;

  // @ApiProperty()
  // nfts: NFT[];
}
export class JWTTokensWithNoneAndRoleDto {
  @ApiProperty()
  accessToken: string;
  @ApiProperty()
  refreshToken: string;
  @ApiProperty()
  user: UserProfileDto;
}

export class UserCredentialsDto {
  email?: string;
  phone?: string;
}
export class UserCredentialsWithSignatureDto extends UserCredentialsDto {
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(10)
  signature: string;
}

export class AddAddressBySignatureDto extends UserCredentialsWithSignatureDto {
  @ApiProperty()
  primary?: boolean;
}

export class VerifySignatureResponseDto {
  @ApiProperty()
  transactionHash: string;

  @ApiProperty()
  ipfsHash: string;
}

export class ChangePasswordInputDto extends EmailInputDto {
  @ApiProperty()
  @MinLength(6)
  @MaxLength(6)
  @IsNotEmpty()
  code: string;

  @ApiProperty()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}

export class RedeemNFTDto {
  @ApiProperty()
  @IsNotEmpty()
  @MinLength(10)
  qrcode: string;

  userId?: string;
}

export class RedeemNFTResponse {
  status: string;
  txHash: string;
  message: string;
}
