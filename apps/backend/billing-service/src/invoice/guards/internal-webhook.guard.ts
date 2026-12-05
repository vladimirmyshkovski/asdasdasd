import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

const HEADER = 'x-internal-webhook-secret';

/**
 * Only api-gateway may call the billing webhook RPC. The gateway has
 * already verified the NowPayments HMAC; this guard stops any other
 * internal caller from forging a payment event over plain gRPC.
 *
 * Empty `INTERNAL_WEBHOOK_SECRET` fails closed.
 */
@Injectable()
export class InternalWebhookGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const secret = this.config.get<string>('nowPayments.internalWebhookSecret');
    if (!secret) {
      return false;
    }

    const rpc = context.switchToRpc().getContext<{
      metadata?: { get(name: string): Array<string | Buffer> };
    }>();
    const raw = rpc?.metadata?.get(HEADER)?.[0];
    if (raw === undefined) {
      return false;
    }

    const expected = Buffer.from(secret);
    const actual = Buffer.from(String(raw));
    return (
      expected.length === actual.length &&
      crypto.timingSafeEqual(expected, actual)
    );
  }
}
