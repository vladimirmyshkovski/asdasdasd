import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientGrpc } from '@nestjs/microservices';
import {
  LEDGER_SERVICE_NAME,
  type LedgerServiceController,
} from './proto-exports';
import { parseGRPCResponse } from '../common/helpers';

@Injectable()
export class LedgerGrpcService implements OnModuleInit {
  private ledgerGrpcService: LedgerServiceController;

  constructor(
    @Inject(LEDGER_SERVICE_NAME)
    private ledgerGrpcClient: ClientGrpc,
  ) {}

  onModuleInit() {
    this.ledgerGrpcService =
      this.ledgerGrpcClient.getService<LedgerServiceController>(
        LEDGER_SERVICE_NAME,
      );
  }

  async getLedger(args: {
    organizationId: string;
    fromUnix: number;
    toUnix: number;
    limit: number;
  }) {
    return parseGRPCResponse(this.ledgerGrpcService.getLedger(args));
  }
}
