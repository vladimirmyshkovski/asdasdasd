import { Controller, Logger } from '@nestjs/common';
import {
  WalletServiceController,
  WalletServiceControllerMethods,
  type ResourceRequest,
  type ResourceResponse,
  type EscrowRequest,
  type EscrowResponse,
  type PayoutRequest,
  type PayoutResponse,
  type WalletRequest,
  type WalletResponse,
} from '@kvads/proto/target/billing/wallet.pb';
import { WalletService } from './wallet.service';

/**
 * WalletController — implements WalletServiceController from generated proto.
 * Uses auth-service pattern: implements + @WalletServiceControllerMethods() (no @GrpcMethod).
 *
 * T1-4 audit fix: passes `request.idempotencyKey` to WalletService methods
 * for client retry safety.
 */
@Controller()
@WalletServiceControllerMethods()
export class WalletController implements WalletServiceController {
  private readonly logger = new Logger(WalletController.name);

  constructor(private readonly walletService: WalletService) {}

  async checkAndConsumeResource(
    request: ResourceRequest,
  ): Promise<ResourceResponse> {
    return this.walletService.checkAndConsumeResource(
      request.organizationId,
      request.resourceType,
      request.amount,
      request.idempotencyKey,
    );
  }

  async lockEscrowFunds(request: EscrowRequest): Promise<EscrowResponse> {
    return this.walletService.lockEscrowFunds(
      request.organizationId,
      request.taskId,
      request.resourceType,
      request.totalAmountCents,
      request.idempotencyKey,
    );
  }

  async releaseEscrowFunds(request: PayoutRequest): Promise<PayoutResponse> {
    return this.walletService.releaseEscrowFunds(
      request.taskId,
      request.executorId,
      request.amountCents,
      request.platformFeeCents,
      request.idempotencyKey,
    );
  }

  async getWallet(request: WalletRequest): Promise<WalletResponse> {
    return this.walletService.getWallet(
      request.organizationId,
      request.resourceTypes,
    );
  }
}
