import {
  Args,
  Context,
  GqlExecutionContext,
  Mutation,
  Resolver,
} from '@nestjs/graphql';

import { AuthService } from './auth.service';

import {
  Logger as CommonLogger,
  ConsoleLogger,
  ExecutionContext,
} from '@nestjs/common';
import { logger } from './auth.logger';
import {
  AuthModel,
  SignInInput,
  SignInOutput,
  SignUpInput,
  SignUpOutput,
} from './models';
import { CallbackInput, CallbackOutput } from './models/callback.model';
import { ClassLoggerDecorator as Logger } from '../common/decorators';

const cookieSettings = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 1000 * 60 * 60 * 24 * 31, // one month
  domain: process.env.NODE_ENV === 'production' ? '.herbievine.com' : undefined,
};

@Logger()
@Resolver(() => AuthModel)
export class AuthResolver {
  private logger: CommonLogger | ConsoleLogger = logger;
  constructor(private readonly authService: AuthService) {}

  @Mutation(() => SignInOutput)
  async signUp(
    @Args('signInData') input: SignInInput,
    @Context() context: ExecutionContext,
  ): Promise<SignInOutput> {
    const { res } = GqlExecutionContext.create(context).getContext();
    const { auth_token } = await this.authService.signIn({
      ...input,
    });
    res.cookie('edgedb-auth-token', auth_token, cookieSettings);
    return { token: auth_token };
  }

  @Mutation(() => SignUpOutput)
  async signIn(
    @Args('signUpData') input: SignUpInput,
    @Context() context: ExecutionContext,
  ): Promise<SignUpOutput> {
    const { res } = GqlExecutionContext.create(context).getContext();
    const { verifier } = await this.authService.signUp({
      ...input,
    });
    res.cookie('edgedb-pkce-verifier', verifier, cookieSettings);
    return { verifier };
  }

  @Mutation(() => CallbackOutput)
  async callback(
    @Args('callbackData') input: CallbackInput,
    @Context() context: ExecutionContext,
  ) {
    const { res } = GqlExecutionContext.create(context).getContext();
    const { auth_token } = await this.authService.callback(input);
    res.cookie('edgedb-auth-token', auth_token, cookieSettings);
    return { token: auth_token };
  }
}
