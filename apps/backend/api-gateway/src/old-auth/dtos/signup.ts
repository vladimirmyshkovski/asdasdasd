import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsString,
  IsUUID,
} from 'class-validator';
import {
  SignUpErrorCode,
  SignUpErrorResponse,
  SignUpRequest,
  SignUpSuccessResponse,
} from '../auth.pb';
import { SignInRequestDto } from './signin';

export class SignUpRequestDto implements SignUpRequest {
  @ApiProperty({ example: 'user@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({
    example: 'strongpassword',
  })
  @IsString()
  password: string;
}

export class SignUpInputDto extends SignInRequestDto {}

export class SignUpSuccessResponseDto implements Omit<
  SignUpSuccessResponse,
  'password' | 'code'
> {
  @ApiProperty({ example: '487cba72-7e5a-11ed-846e-032c05ae1619' })
  @IsUUID()
  id: string;

  @ApiProperty({ example: 'user@email.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  verified: boolean;
}

export class SignUpErrorResponseDto implements SignUpErrorResponse {
  @ApiProperty({ example: 'User already exists' })
  @IsString()
  message: string;

  @ApiProperty({ example: 1 })
  @IsNumber()
  code: SignUpErrorCode;
}

export class SignUpResponseOmitDto {
  @ApiProperty()
  success?: Omit<SignUpSuccessResponseDto, 'password' | 'email'>;
}

export class SignUpResponseDto extends SignUpResponseOmitDto {
  // @ApiProperty()
  // successResponse?: SignUpSuccessResponseDto;

  @ApiProperty()
  error?: SignUpErrorResponseDto;
}

export class SignUpOutputDto extends SignUpResponseDto {}
