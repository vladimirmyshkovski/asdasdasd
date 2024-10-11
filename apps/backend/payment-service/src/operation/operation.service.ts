import { Inject, LoggerService } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import { getLogger } from './operation.logger';
import { PaymentOperationDatabaseProvider } from './provider';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type {
  CreatePaymentOperationArgs,
  CreatePaymentOperationReturns,
  GetPaymentOperationByIdArgs,
  GetPaymentOperationByIdReturns,
  GetPaymentOperationsByAccountAndCurrencyIdArgs,
  GetPaymentOperationsByAccountAndCurrencyIdReturns,
  GetPaymentOperationsByAccountArgs,
  GetPaymentOperationsByAccountReturns,
  GetPaymentOperationsByAccountTotalIncomeArgs,
} from '../../edgeql/queries';
import { PaymentAmountService } from '../amount';
import { Cache } from 'cache-manager';

@Injectable()
export class PaymentOperationService {
  private readonly logger: LoggerService;
  constructor(
    private readonly database: PaymentOperationDatabaseProvider,
    private readonly amountService: PaymentAmountService,
  ) {
    this.logger = getLogger();
  }

  @Inject(CACHE_MANAGER)
  private readonly cacheManager: Cache;

  async createPaymentOperation(
    args: CreatePaymentOperationArgs,
  ): Promise<CreatePaymentOperationReturns> {
    const balance = await this.getBalanceByAccount({ account: args.from });
    const id = args.amountId;
    const amount = await this.amountService.getPaymentAmountById({ id });
    if (amount) {
      if (balance < amount.value) {
        throw new Error(
          `Not enought amount. Need ${amount.value} but have ${balance}`,
        );
      }
      return await this.database.createPaymentOperation(args);
    }
    throw new Error();
  }

  async getPaymentOperationById(
    args: GetPaymentOperationByIdArgs,
  ): Promise<GetPaymentOperationByIdReturns> {
    const operation = await this.database.getPaymentOperationById(args);
    if (operation) {
      return {
        ...operation,
      };
    }
    throw Error();
  }

  async getPaymentOperationsByAccount(
    args: GetPaymentOperationsByAccountArgs,
  ): Promise<GetPaymentOperationsByAccountReturns> {
    const operations = await this.database.getPaymentOperationsByAccount(args);
    if (operations) {
      return {
        ...operations,
      };
    }
    throw Error();
  }

  async getPaymentOperationsByAccountAndCurrencyId(
    args: GetPaymentOperationsByAccountAndCurrencyIdArgs,
  ): Promise<GetPaymentOperationsByAccountAndCurrencyIdReturns> {
    const operations = await this.database.getPaymentOperationsByAccount(args);
    if (operations) {
      return {
        ...operations,
      };
    }
    throw Error();
  }

  async getBalanceByAccount(
    args: GetPaymentOperationsByAccountTotalIncomeArgs,
  ): Promise<number> {
    const income = await this.database.getPaymentOperationsByAccountTotalIncome(
      args,
    );
    const outcome =
      await this.database.getPaymentOperationsByAccountTotalOutcome(args);
    return income - outcome;
  }

  async getBalanceByAccountAndCurrencyId(
    args: GetPaymentOperationsByAccountTotalIncomeArgs,
  ): Promise<number> {
    const income = await this.database.getPaymentOperationsByAccountTotalIncome(
      args,
    );
    const outcome =
      await this.database.getPaymentOperationsByAccountTotalOutcome(args);
    return income - outcome;
  }
}
