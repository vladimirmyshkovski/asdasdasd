import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  SignInRequestDto,
  SignInResponseDto,
  SignUpRequestDto,
  SignUpResponseDto,
} from './dtos';

@Controller('auth')
@ApiTags('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  /**
   * SignIn
   */

  @UseGuards(AuthGuard('local'))
  @Post('signin')
  @ApiOkResponse({
    description: 'Sign in method',
    type: SignInResponseDto,
  })
  async signin(@Body() data: SignInRequestDto): Promise<SignInResponseDto> {
    return await this.authService.signin(data);
  }

  /**
   * SignUp
   */
  @Post('signup')
  @ApiCreatedResponse({
    description: 'Sign up method',
    type: SignUpResponseDto,
  })
  async signup(@Body() data: SignUpRequestDto): Promise<SignUpResponseDto> {
    return await this.authService.signup(data);
  }
}
