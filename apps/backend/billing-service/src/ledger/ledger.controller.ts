import { Controller, Logger } from '@nestjs/common';
import {
  LedgerServiceController,
  LedgerServiceControllerMethods,
  type LedgerRequest,
  type LedgerResponse,
} from '@kvads/proto/src/target/billing/ledger.pb';
import { LedgerService } from './ledger.service';

/**
 * LedgerController — implements LedgerServiceController from generated proto.
 * Uses auth-service pattern: implements + @LedgerServiceControllerMethods() (no @GrpcMethod).
 */
@Controller()
@LedgerServiceControllerMethods()
export class LedgerController implements LedgerServiceController {
  private readonly logger = new Logger(LedgerController.name);

  constructor(private readonly ledgerService: LedgerService) {}

  async getLedger(request: LedgerRequest): Promise<LedgerResponse> {
    return this.ledgerService.getLedger(
      request.organizationId,
      request.fromUnix,
      request.toUnix,
      request.limit,
    );
  }
}
