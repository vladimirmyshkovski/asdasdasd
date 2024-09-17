import { Controller, LoggerService } from '@nestjs/common';
import {
  PaymentOperationServiceControllerMethods,
  PaymentOperationServiceController,
  GetPaymentOperationByIdRequest,
  GetPaymentOperationByIdResponse,
  GetPaymentOperationsByAccountRequest,
  CreatePaymentOperationRequest,
  CreatePaymentOperationResponse,
  PaymentOperationServiceErrorCode,
  GetPaymentOperationsByAccountResponse,
  GetBalanceByAccountResponse,
  GetBalanceByAccountAndCurrencyIdResponse,
  GetPaymentOperationsByAccountAndCurrencyIdRequest,
  GetPaymentOperationsByAccountAndCurrencyIdResponse,
} from '@kvads/proto/dist/target/payment/operation/operation.pb';
import { logger } from './operation.logger';
import { PaymentOperationService } from './operation.service';

@Controller()
@PaymentOperationServiceControllerMethods()
export class PaymentOperationController
  implements PaymentOperationServiceController
{
  private readonly logger: LoggerService = logger;
  constructor(private readonly operationService: PaymentOperationService) {}

  async createPaymentOperation(
    request: CreatePaymentOperationRequest,
  ): Promise<CreatePaymentOperationResponse> {
    const success = await this.operationService.createPaymentOperation({
      ...request,
    });
    return { success };
  }

  async getPaymentOperationById(
    request: GetPaymentOperationByIdRequest,
  ): Promise<GetPaymentOperationByIdResponse> {
    const success = await this.operationService.getPaymentOperationById(
      request,
    );
    if (success) {
      return { success: { id: request.id, ...success } };
    }
    return {
      error: {
        message: 'PAYMENT_OPERATION_DOES_NOT_EXISTS',
        code: PaymentOperationServiceErrorCode.PAYMENT_OPERATION_DOES_NOT_EXISTS,
      },
    };
  }

  async getPaymentOperationsByAccount(
    request: GetPaymentOperationsByAccountRequest,
  ): Promise<GetPaymentOperationsByAccountResponse> {
    const success = await this.operationService.getPaymentOperationsByAccount({
      ...request,
    });
    if (success) {
      return { success: { operations: success || [] } };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentOperationServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getPaymentOperationsByAccountAndCurrencyId(
    request: GetPaymentOperationsByAccountAndCurrencyIdRequest,
  ): Promise<GetPaymentOperationsByAccountAndCurrencyIdResponse> {
    const success =
      await this.operationService.getPaymentOperationsByAccountAndCurrencyId({
        ...request,
      });
    if (success) {
      return { success: { operations: success } };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentOperationServiceErrorCode.UNRECOGNIZED,
      },
    };
  }

  async getBalanceByAccount(
    request: GetPaymentOperationsByAccountRequest,
  ): Promise<GetBalanceByAccountResponse> {
    try {
      const balance = await this.operationService.getBalanceByAccount({
        ...request,
      });
      return { success: { balance } };
    } catch {
      return {
        error: {
          message: 'UNRECOGNIZED',
          code: PaymentOperationServiceErrorCode.UNRECOGNIZED,
        },
      };
    }
  }

  async getBalanceByAccountAndCurrencyId(
    request: GetPaymentOperationsByAccountAndCurrencyIdRequest,
  ): Promise<GetBalanceByAccountAndCurrencyIdResponse> {
    const success =
      await this.operationService.getBalanceByAccountAndCurrencyId({
        ...request,
      });
    if (success) {
      return { success: { balance: success } };
    }
    return {
      error: {
        message: 'UNRECOGNIZED',
        code: PaymentOperationServiceErrorCode.UNRECOGNIZED,
      },
    };
  }
}
