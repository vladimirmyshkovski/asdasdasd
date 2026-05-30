import {
  BadGatewayException,
  BadRequestException,
  Inject,
  Injectable,
  OnModuleInit,
} from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import { SignUpErrorCode } from './auth.pb';
import {
  GetUserByEmailErrorResponse_ErrorCode,
  USER_SERVICE_NAME,
  UserServiceController,
} from './user.pb';
import {
  SignInInputDto,
  SignInOutputDto,
  SignUpInputDto,
  SignUpOutputDto,
} from './dtos';
import { parseGRPCResponse } from '../common/helpers';
import { PasswordProvider } from './providers';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { SecurityConfig } from '../common/configs/config.interface';

@Injectable()
export class AuthService implements OnModuleInit {
  private userGRPCService: UserServiceController;
  private readonly configService: ConfigService;
  private readonly jwtService: JwtService;
  private readonly passwordProvider: PasswordProvider;

  constructor(@Inject(USER_SERVICE_NAME) private userClient: ClientGrpc) {}

  onModuleInit() {
    this.userGRPCService =
      this.userClient.getService<UserServiceController>(USER_SERVICE_NAME);
  }

  /*
  async doesUserExist(email: string): Promise<boolean> {
    const { success } = await parseGRPCResponse(
      this.userGRPCService.getUserByEmail({ email }),
    );
    return success ? true : false;
  }
  */

  async signup(input: SignUpInputDto): Promise<SignUpOutputDto> {
    try {
      const { email, password } = input;
      const getUserByEmailResponse = await parseGRPCResponse(
        this.userGRPCService.getUserByEmail({ email }),
      );
      // User already axists
      if (getUserByEmailResponse.success) {
        return {
          error: {
            message: 'The User already exists',
            code: SignUpErrorCode.ALREADY_EXISTS,
          },
        };
      }

      input.password = await this.passwordProvider.hashPassword({
        password,
      });
      // const code = await this.generateVerificationCode();
      const createUserResponse = await parseGRPCResponse(
        this.userGRPCService.createUser({
          ...input,
        }),
      );
      if (createUserResponse.success) {
        const id = createUserResponse.success.id;
        const success = await parseGRPCResponse(
          this.userGRPCService.getUserById({
            id: createUserResponse.success.id,
          }),
        );
        return {
          success: success ? { id, ...success, verified: false } : undefined,
        };
      } else {
        throw new Error();
      }

      /*
      const { success, error } = await parseGRPCResponse(
        this.authGRPCService.signUp(input),
      );
      if (success) {
        return { success };
      } else if (error) {
        if (error.code === SignUpErrorCode.UNRECOGNIZED) {
        }
        const message = parseSignUpErrorCode(error.code);
        throw new BadRequestException(message);
        // } else if (error && error error.code === SignUpErrorCode.ALREADY_EXISTS) {
        //   throw new BadRequestException(SignUpErrorCode.ALREADY_EXISTS);
      } else {
        throw new BadGatewayException(SignUpErrorCode.UNRECOGNIZED);
      }
      */
    } catch {
      throw new BadGatewayException(`Something's wrong!`);
    }
  }

  async signin(input: SignInInputDto): Promise<SignInOutputDto> {
    try {
      const { email, password } = input;
      const { success, error } = await parseGRPCResponse(
        this.userGRPCService.getUserByEmail({ email }),
      );
      if (success) {
        const validPassword = await this.passwordProvider.validatePassword({
          password: password,
          hashedPassword: success.password,
        });
        if (!validPassword) {
          throw new BadRequestException('Invalid password');
          /*
          return {
            error: {
              message: 'Invalid password',
              code: SignInErrorCode.INVALID_PASSWORD,
            },
          };
          */
        }
        return this.generateTokens({ userId: 'user.id' });
      } else if (error) {
        switch (error.code) {
          case GetUserByEmailErrorResponse_ErrorCode.EMAIL_DOES_NOT_EXIST:
            throw new BadRequestException(
              'User with this email does not exist',
            );
          case GetUserByEmailErrorResponse_ErrorCode.EMAIL_INVALID:
            throw new BadRequestException('Invalid email');
          case GetUserByEmailErrorResponse_ErrorCode.UNRECOGNIZED:
            throw new BadRequestException("Something's wrong");
        }
      } else {
        throw new BadGatewayException();
      }
      // console.log('user', user);
      /*
      if (!user) {
        return {
          error: {
            message: 'The user does not exist',
            code: SignInErrorCode.NOT_EXIST,
          },
        };
      }
      if (!user.verified) {
        return {
          error: {
            message: 'User is not verified',
            code: SignInErrorCode.NOT_ViERIFIED,
          },
        };
      }
      // return { success };
    } catch (error) {
      console.log('error', error);
      throw new BadRequestException('');
      /*
      return {

        error: {
          code: SignInErrorCode.UNRECOGNIZED,
          message: `Something's wrong!`,
        },
      };
        */
    } catch {
      throw new BadGatewayException(`Something's wrong!`);
    }
    /*
    try {
      const { success, error } = await parseGRPCResponse(
        this.userGRPCService.signin(input),
      );
      if (success) {
        return { ...success };
      } else if (error && error.code === SignInErrorCode.INVALID_PASSWORD) {
        throw new BadRequestException(SignInErrorCode.INVALID_PASSWORD);
      } else if (error && error.code === SignInErrorCode.NOT_EXIST) {
        throw new BadRequestException(SignInErrorCode.NOT_EXIST);
      } else if (error && error.code === SignInErrorCode.NOT_VERIFIED) {
        throw new BadRequestException(SignInErrorCode.NOT_VERIFIED);
      } else {
        throw new BadGatewayException(SignInErrorCode.UNRECOGNIZED);
      }
    } catch {
      throw new BadGatewayException(`Something's wrong!`);
    }
    */
  }

  async validateUser(email: string, password: string): Promise<any> {
    const { success } = await parseGRPCResponse(
      this.userGRPCService.getUserByEmail({ email }),
    );
    if (success && success.password === password) {
      const { password, ...result } = success;
      return result;
    }
    return null;
  }

  private generateTokens(payload: { userId: string }): SignInOutputDto {
    return {
      accessToken: this.generateAccessToken(payload),
      refreshToken: this.generateRefreshToken(payload),
    };
  }

  private generateAccessToken(payload: { userId: string }): string {
    return this.jwtService.sign(payload);
  }

  private generateRefreshToken(payload: { userId: string }): string {
    const securityConfig = this.configService.get<SecurityConfig>(
      'security',
    ) as SecurityConfig;
    return this.jwtService.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: securityConfig.refreshIn as any,
    });
  }
}
