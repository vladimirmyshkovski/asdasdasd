import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ExecutionContextHost } from '@nestjs/core/helpers/execution-context-host';
import { AuthenticationError } from 'apollo-server-core';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from '../auth.service';

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private authService: AuthService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { req } = GqlExecutionContext.create(context).getContext();
    const authToken = this.extractTokenFromHeader(req);
    console.log('token', authToken);
    if (!authToken) {
      throw new UnauthorizedException();
    }
    try {
      const secret = this.configService.get(
        'JWT_ACCESS_SECRET',
        'F2KHaJfHi9Dzd8+6DI7FB9IFIoJXnhz2rzG/UzCRE7jTtYxqgTHHydc8xnN6emDB3tlR99FvPsyJfcVLVcQ5odSQpceDXplBOP+N14+EBy2mV6rA/7W7azIEKebtr9TVKrpBTMTOLAXo08ZnA6lvjn0VMs95za6Pta7VW62hjcb8jy6yxulvvU5SWnwa0x2z401K0pLK7byDD5eNqgTl40YaeOGoQ0iCkSmGxvLxyQgCIz2IU0zUbBwC9bQsTDORvflunruJznHuMxwbfYo/czQIIGuawU0H+G3GJZ3hecZLQlvwYCyLF37PFQVrcNMtUuGyDy2OyYtYHru2GW5B7Q',
      );
      console.log('secret', secret);
      console.log('jwtService', this.jwtService);
      const payload = await this.jwtService.verifyAsync(authToken, {
        secret,
      });
      console.log('payload', payload);
      console.log('authService', this.authService);
      const { success, error } = await this.authService.getCurrentAccount({
        authToken,
      });
      console.log('success', success);
      console.log('error', error);
      if (success) {
        // 💡 We're assigning the payload to the request object here
        // so that we can access it in our route handlers
        req['user'] = {
          ...payload,
          token: authToken,
          account: success.account,
        };
        console.log('req.ser', req.user);
      } else if (error) {
        throw new UnauthorizedException();
      } else {
        throw new UnauthorizedException();
      }

      // return true;
      // return super.canActivate(new ExecutionContextHost([req])) as boolean;
    } catch (error) {
      console.error('error', error);
      throw new UnauthorizedException();
    }

    // return canActivate(new ExecutionContextHost([req])) as boolean;
    return true;
  }

  handleRequest(err: any, user: any) {
    console.log('err', err);
    console.log('user', user);
    if (err || !user) {
      throw err || new AuthenticationError('GqlAuthGuard');
    }
    return user;
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
