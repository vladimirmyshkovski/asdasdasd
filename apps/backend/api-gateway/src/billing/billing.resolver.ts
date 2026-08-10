import { Injectable, UseGuards } from '@nestjs/common';
import { Args, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Throttle } from '@nestjs/throttler';
import {
  GqlAuthGuard,
  GqlThrottlerGuard,
  PermissionGuard,
  RequirePermission,
} from '@auth';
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

/**
 * BillingResolver — every operation requires authentication + a
 * `Billing*` permission (see `docs/auth/PERMISSIONS.md`).
 *
 * Permission mapping (T1-1 audit fix):
 * - `BillingView`     → queries (getWallet, getLedger) + checkAndConsumeResource
 *                       (consumes from quota pool — semantically a "view"
 *                       of remaining balance, with side effects)
 * - `BillingDeposit`  → createInvoice, lockEscrowFunds, activatePlan
 *                       (puts money into the org's billing surface)
 * - `BillingWithdraw` → releaseEscrowFunds
 *                       (pays out escrow to executor)
 *
 * Class-level `GqlThrottlerGuard` keys per-resolver-method throttling
 * (the default ThrottlerGuard registered as APP_GUARD collapses all GQL
 * operations on this resolver into one bucket — see GqlThrottlerGuard).
 *
 * Per-method `@Throttle({ default: { limit: 20, ttl: 60_000 } })`
 * overrides apply on top of the global 100 req/60s default.
 */
@Injectable()
@UseGuards(GqlThrottlerGuard)
@Resolver()
export class BillingResolver {
  constructor(private readonly billingService: BillingService) {}

  @Query(() => WalletResponseModel)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @RequirePermission('BillingView')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @RequirePermission('BillingView')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  @RequirePermission('BillingView')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @RequirePermission('BillingDeposit')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @RequirePermission('BillingWithdraw')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('BillingDeposit')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @RequirePermission('BillingDeposit')
  @UseGuards(GqlAuthGuard, PermissionGuard)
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
