import { ExecutionContext, createParamDecorator } from '@nestjs/common';

/**
 * Decorator to extract permissions from the GQL context.
 * Use after GqlAuthGuard has validated the token and set the user context.
 */
export const Permissions = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user?.permissions ?? [];
  },
);
