import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';
import {
  SignInErrorCode,
  SignInErrorResponse,
  SignInRequest,
  SignInResponse,
  SignInSuccessResponse,
} from '../auth.pb';

export class SignInRequestDto implements SignInRequest {
  /**
   * @minLengt 1
   * @maxLength 255
   */
  @ApiProperty({ example: 'user@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'strongpassword' })
  @IsString()
  password: string;
}

export class SignInInputDto extends SignInRequestDto {}

export class SignInSuccessResponseDto implements SignInSuccessResponse {
  @ApiProperty({ example: 'asdasdasd' })
  @IsString()
  accessToken: string;

  @ApiProperty({ example: 'asdasd ' })
  @IsString()
  refreshToken: string;
}

export class SignInErrorResponseDto implements SignInErrorResponse {
  @ApiProperty({ example: 'User not exist' })
  @IsString()
  message: string;

  @ApiProperty({ example: 1 })
  @IsString()
  code: SignInErrorCode;
}

export class SignInResponseDto implements SignInSuccessResponseDto {
  @ApiProperty({ example: 'asdasdasd' })
  @IsString()
  accessToken: string;

  @ApiProperty({ example: 'asdasd ' })
  @IsString()
  refreshToken: string;
  // @ApiProperty()
  // success?: SignInSuccessResponseDto;
  // @ApiProperty()
  // error?: SignInErrorResponseDto;
}

export class SignInOutputDto extends SignInResponseDto {}
