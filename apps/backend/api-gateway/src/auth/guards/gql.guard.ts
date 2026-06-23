import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AccountService } from '../account/account.service';

@Injectable()
export class GqlAuthGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private readonly configService: ConfigService,
    private accountService: AccountService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const { req } = GqlExecutionContext.create(context).getContext();
    const authToken = this.extractTokenFromHeader(req);
    if (!authToken) {
      throw new UnauthorizedException();
    }
    try {
      const secret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
      const payload = await this.jwtService.verifyAsync(authToken, {
        secret,
      });
      const { success, error } = await this.accountService.getCurrentAccount({
        authToken,
      });
      if (success) {
        // 💡 We're assigning the payload to the request object here
        // so that we can access it in our route handlers
        req['user'] = {
          ...payload,
          token: authToken,
          ...success,
        };
      } else if (error) {
        throw new UnauthorizedException();
      } else {
        throw new UnauthorizedException();
      }

      // return true;
      // return super.canActivate(new ExecutionContextHost([req])) as boolean;
    } catch (error) {
      throw new UnauthorizedException();
    }
    // return canActivate(new ExecutionContextHost([req])) as boolean;
    return true;
  }

  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('GqlAuthGuard');
    }
    return user;
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
