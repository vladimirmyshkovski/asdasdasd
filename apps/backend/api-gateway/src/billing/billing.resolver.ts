import { Injectable } from '@nestjs/common';
import { Args, Int, Mutation, Query } from '@nestjs/graphql';
import { BillingService } from './billing.service';
import {
  ActivationResponseModel,
  EscrowResponseModel,
  InvoiceResponseModel,
  LedgerResponseModel,
  PayoutResponseModel,
  ResourceResponseModel,
  WalletResponseModel,
} from './billing.model';

@Injectable()
export class BillingResolver {
  constructor(private readonly billingService: BillingService) {}

  @Query(() => WalletResponseModel)
  async getWallet(
    @Args('organizationId') organizationId: string,
    @Args('resourceTypes', { type: () => [String] }) resourceTypes: string[],
  ) {
    return this.billingService.getWallet({
      organizationId,
      resourceTypes,
    });
  }

  @Query(() => LedgerResponseModel)
  async getLedger(
    @Args('organizationId') organizationId: string,
    @Args('fromUnix', { type: () => Int }) fromUnix: number,
    @Args('toUnix', { type: () => Int }) toUnix: number,
    @Args('limit', { type: () => Int }) limit: number,
  ) {
    return this.billingService.getLedger({
      organizationId,
      fromUnix,
      toUnix,
      limit,
    });
  }

  @Mutation(() => ResourceResponseModel)
  async checkAndConsumeResource(
    @Args('organizationId') organizationId: string,
    @Args('resourceType') resourceType: string,
    @Args('amount', { type: () => Int }) amount: number,
    @Args('idempotencyKey', { nullable: true }) idempotencyKey?: string,
  ) {
    return this.billingService.checkAndConsumeResource({
      organizationId,
      resourceType,
      amount,
      idempotencyKey,
    });
  }

  @Mutation(() => EscrowResponseModel)
  async lockEscrowFunds(
    @Args('organizationId') organizationId: string,
    @Args('taskId') taskId: string,
    @Args('resourceType') resourceType: string,
    @Args('totalAmountCents', { type: () => Int }) totalAmountCents: number,
    @Args('idempotencyKey', { nullable: true }) idempotencyKey?: string,
  ) {
    return this.billingService.lockEscrowFunds({
      organizationId,
      taskId,
      resourceType,
      totalAmountCents,
      idempotencyKey,
    });
  }

  @Mutation(() => PayoutResponseModel)
  async releaseEscrowFunds(
    @Args('taskId') taskId: string,
    @Args('executorId') executorId: string,
    @Args('amountCents', { type: () => Int }) amountCents: number,
    @Args('platformFeeCents', { type: () => Int }) platformFeeCents: number,
    @Args('idempotencyKey', { nullable: true }) idempotencyKey?: string,
  ) {
    return this.billingService.releaseEscrowFunds({
      taskId,
      executorId,
      amountCents,
      platformFeeCents,
      idempotencyKey,
    });
  }

  @Mutation(() => InvoiceResponseModel)
  async createInvoice(
    @Args('organizationId') organizationId: string,
    @Args('planId') planId: string,
    @Args('amountCents', { type: () => Int }) amountCents: number,
    @Args('payCurrency') payCurrency: string,
    @Args('idempotencyKey', { nullable: true }) idempotencyKey?: string,
  ) {
    return this.billingService.createInvoice({
      organizationId,
      planId,
      amountCents,
      payCurrency,
      idempotencyKey,
    });
  }

  @Mutation(() => ActivationResponseModel)
  async activatePlan(
    @Args('organizationId') organizationId: string,
    @Args('planId') planId: string,
  ) {
    return this.billingService.activatePlan({
      organizationId,
      planId,
    });
  }
}
