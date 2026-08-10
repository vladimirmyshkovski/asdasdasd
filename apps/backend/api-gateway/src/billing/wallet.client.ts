import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  WALLET_SERVICE_NAME,
  type WalletServiceController,
} from './proto-exports';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class WalletGrpcService implements OnModuleInit {
  private walletGrpcService: WalletServiceController;

  constructor(
    @Inject(WALLET_SERVICE_NAME)
    private walletGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.walletGrpcService =
      this.walletGrpcClient.getService<WalletServiceController>(
        WALLET_SERVICE_NAME,
      );
  }

  async getWallet(args: { organizationId: string; resourceTypes: string[] }) {
    return parseGRPCResponse(this.walletGrpcService.getWallet(args));
  }

  async checkAndConsumeResource(args: {
    organizationId: string;
    resourceType: string;
    amount: number;
    idempotencyKey?: string;
  }) {
    return parseGRPCResponse(
      this.walletGrpcService.checkAndConsumeResource({
        organizationId: args.organizationId,
        resourceType: args.resourceType,
        amount: args.amount,
        idempotencyKey: args.idempotencyKey ?? '',
      }),
    );
  }

  async lockEscrowFunds(args: {
    organizationId: string;
    taskId: string;
    resourceType: string;
    totalAmountCents: number;
    idempotencyKey?: string;
  }) {
    return parseGRPCResponse(
      this.walletGrpcService.lockEscrowFunds({
        organizationId: args.organizationId,
        taskId: args.taskId,
        resourceType: args.resourceType,
        totalAmountCents: args.totalAmountCents,
        idempotencyKey: args.idempotencyKey ?? '',
      }),
    );
  }

  async releaseEscrowFunds(args: {
    taskId: string;
    executorId: string;
    amountCents: number;
    platformFeeCents: number;
    idempotencyKey?: string;
  }) {
    return parseGRPCResponse(
      this.walletGrpcService.releaseEscrowFunds({
        taskId: args.taskId,
        executorId: args.executorId,
        amountCents: args.amountCents,
        platformFeeCents: args.platformFeeCents,
        idempotencyKey: args.idempotencyKey ?? '',
      }),
    );
  }
}
