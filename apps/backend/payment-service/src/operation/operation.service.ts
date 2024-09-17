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
    const balance = await this.getBalanceByAccount(args);
    console.log('balance', balance);
    const id = args.amountId;
    const amount = await this.amountService.getPaymentAmountById({ id });
    if (amount) {
      if (!args.income && balance < amount.value) {
        throw new Error('Not enought amount');
        // return await this.database.createPaymentOperation(args);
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
    args: GetPaymentOperationsByAccountArgs,
  ): Promise<number> {
    const operations = await this.getPaymentOperationsByAccount(args);
    console.log('operations', operations);
    let balance = 0;
    if (operations && Array.isArray(Object.values(operations))) {
      for (const operation of Object.values(operations)) {
        if (operation.income) balance += operation.amount.value;
        else balance -= operation.amount.value;
      }
    }
    return balance;
  }

  async getBalanceByAccountAndCurrencyId(
    args: GetPaymentOperationsByAccountAndCurrencyIdArgs,
  ): Promise<number> {
    const operations = await this.getPaymentOperationsByAccountAndCurrencyId(
      args,
    );
    let balance = 0;
    for (const operation of operations) {
      if (operation.income) balance += operation.amount.value;
      else balance -= operation.amount.value;
    }
    return balance;
  }
}
