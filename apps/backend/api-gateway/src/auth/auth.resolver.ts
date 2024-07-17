import {
  Resolver,
  Args,
  Mutation,
  Context,
  GqlExecutionContext,
} from '@nestjs/graphql';
import { AuthService } from './auth.service';
import { ConsoleLogger, Logger, ExecutionContext } from '@nestjs/common';
import { logger } from './auth.logger';
import {
  AuthModel,
  SignInInput,
  SignInOutput,
  SignUpInput,
  SignUpOutput,
} from './models';
import { CallbackInput, CallbackOutput } from './models/callback.model';

const cookieSettings = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 1000 * 60 * 60 * 24 * 31, // one month
  domain: process.env.NODE_ENV === 'production' ? '.herbievine.com' : undefined,
};

@Resolver((of: any) => AuthModel)
export class AuthResolver {
  private logger: Logger | ConsoleLogger = logger;
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => SignInOutput)
  async signUp(
    @Args('signInData')
    input: SignInInput,
    @Context() context: ExecutionContext,
  ): Promise<SignInOutput> {
    const { res } = GqlExecutionContext.create(context).getContext();
    this.logger.log('input in AuthService.signIn', input);

    const { auth_token } = await this.authService.signIn({
      ...input,
    });

    //   'Set-Cookie': `edgedb-auth-token=${auth_token}; HttpOnly; Path=/; Secure; SameSite=Strict`

    res.cookie('edgedb-auth-token', auth_token, cookieSettings);

    this.logger.log('auth_token in AuthService.signIn', auth_token);
    return { token: auth_token };
  }

  @Mutation(() => SignUpOutput)
  async signIn(
    @Args('signUpData')
    input: SignUpInput,
    @Context() context: ExecutionContext,
  ): Promise<SignUpOutput> {
    const { res } = GqlExecutionContext.create(context).getContext();
    this.logger.log('input in AuthService.signUp', input);

    const { verifier } = await this.authService.signUp({
      ...input,
    });

    // 'Set-Cookie': `edgedb-pkce-verifier=${pkce.verifier}; HttpOnly; Path=/; Secure; SameSite=Strict`

    res.cookie('edgedb-pkce-verifier', verifier, cookieSettings);

    this.logger.log('verifier in AuthService.signIn', verifier);
    return { verifier };
  }

  @Mutation(() => CallbackOutput)
  async callback(
    @Args('callbackData')
    input: CallbackInput,
    @Context() context: ExecutionContext,
  ) {
    const { res } = GqlExecutionContext.create(context).getContext();
    const { auth_token } = await this.authService.callback(input);
    res.cookie('edgedb-auth-token', auth_token, cookieSettings);

    this.logger.log('auth_token in AuthService.signIn', auth_token);
    return { token: auth_token };
  }
}
