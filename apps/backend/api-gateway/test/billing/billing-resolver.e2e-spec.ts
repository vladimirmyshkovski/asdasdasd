import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { GraphQLModule } from '@nestjs/graphql';
import { ClientGrpc } from '@nestjs/microservices';
import { Test } from '@nestjs/testing';
import { ORGANIZATION_SERVICE_NAME } from '@proto/auth/organization.pb';
import { status } from '@grpc/grpc-js';
import request from 'supertest';
import {
  GqlAuthGuard,
  GqlThrottlerGuard,
  PermissionGuard,
} from '../../src/auth';
import { AccountService } from '../../src/auth/account/account.service';
import { BillingResolver } from '../../src/billing/billing.resolver';
import { BillingService } from '../../src/billing/billing.service';
import { InvoiceGrpcService } from '../../src/billing/invoice.client';
import { LedgerGrpcService } from '../../src/billing/ledger.client';
import { PlanGrpcService } from '../../src/billing/plan.client';
import { WalletGrpcService } from '../../src/billing/wallet.client';

const SECRET = 'billing-resolver-e2e-secret';
const ACCOUNT_ID = '00000000-0000-4000-8000-000000000001';
const ORG_ID = '00000000-0000-4000-8000-000000000002';
const TASK_ID = '00000000-0000-4000-8000-000000000003';
const EXECUTOR_ID = '00000000-0000-4000-8000-000000000004';
const PLAN_ID = '00000000-0000-4000-8000-000000000005';

const GET_WALLET = `
  query GetWallet($organizationId: String!, $resourceTypes: [String!]!) {
    getWallet(organizationId: $organizationId, resourceTypes: $resourceTypes) {
      entries {
        resourceType
        availableAmount
        lockedAmount
        expiresAtUnix
      }
    }
  }
`;

const GET_LEDGER = `
  query GetLedger(
    $organizationId: String!
    $fromUnix: Int!
    $toUnix: Int!
    $limit: Int!
  ) {
    getLedger(
      organizationId: $organizationId
      fromUnix: $fromUnix
      toUnix: $toUnix
      limit: $limit
    ) {
      entries {
        id
        type
        resourceType
        amount
        createdAtUnix
        relatedTaskId
        relatedInvoiceId
      }
    }
  }
`;

const CHECK_AND_CONSUME = `
  mutation CheckAndConsume(
    $organizationId: String!
    $resourceType: String!
    $amount: Int!
  ) {
    checkAndConsumeResource(
      organizationId: $organizationId
      resourceType: $resourceType
      amount: $amount
    ) {
      allowed
      chargingMode
      reason
    }
  }
`;

const LOCK_ESCROW = `
  mutation LockEscrow(
    $organizationId: String!
    $taskId: String!
    $resourceType: String!
    $totalAmountCents: Int!
  ) {
    lockEscrowFunds(
      organizationId: $organizationId
      taskId: $taskId
      resourceType: $resourceType
      totalAmountCents: $totalAmountCents
    ) {
      locked
      escrowTransactionId
    }
  }
`;

const RELEASE_ESCROW = `
  mutation ReleaseEscrow(
    $taskId: String!
    $executorId: String!
    $amountCents: Int!
    $platformFeeCents: Int!
  ) {
    releaseEscrowFunds(
      taskId: $taskId
      executorId: $executorId
      amountCents: $amountCents
      platformFeeCents: $platformFeeCents
    ) {
      paid
      payoutTransactionId
    }
  }
`;

const CREATE_INVOICE = `
  mutation CreateInvoice(
    $organizationId: String!
    $planId: String!
    $amountCents: Int!
    $payCurrency: String!
  ) {
    createInvoice(
      organizationId: $organizationId
      planId: $planId
      amountCents: $amountCents
      payCurrency: $payCurrency
    ) {
      invoiceId
      payAddress
      payAmountCents
      paymentId
    }
  }
`;

const ACTIVATE_PLAN = `
  mutation ActivatePlan($organizationId: String!, $planId: String!) {
    activatePlan(organizationId: $organizationId, planId: $planId) {
      subscriptionId
      granted {
        resourceType
        volume
        expiresAtUnix
      }
    }
  }
`;

interface Operation {
  name: string;
  query: string;
  variables: Record<string, unknown>;
}

const OPERATIONS: Operation[] = [
  {
    name: 'getWallet',
    query: GET_WALLET,
    variables: { organizationId: ORG_ID, resourceTypes: ['CmsPosts'] },
  },
  {
    name: 'getLedger',
    query: GET_LEDGER,
    variables: { organizationId: ORG_ID, fromUnix: 0, toUnix: 1, limit: 10 },
  },
  {
    name: 'checkAndConsumeResource',
    query: CHECK_AND_CONSUME,
    variables: {
      organizationId: ORG_ID,
      resourceType: 'CmsPosts',
      amount: 1,
    },
  },
  {
    name: 'lockEscrowFunds',
    query: LOCK_ESCROW,
    variables: {
      organizationId: ORG_ID,
      taskId: TASK_ID,
      resourceType: 'USD',
      totalAmountCents: 100,
    },
  },
  {
    name: 'releaseEscrowFunds',
    query: RELEASE_ESCROW,
    variables: {
      taskId: TASK_ID,
      executorId: EXECUTOR_ID,
      amountCents: 100,
      platformFeeCents: 10,
    },
  },
  {
    name: 'createInvoice',
    query: CREATE_INVOICE,
    variables: {
      organizationId: ORG_ID,
      planId: PLAN_ID,
      amountCents: 100,
      payCurrency: 'usd',
    },
  },
  {
    name: 'activatePlan',
    query: ACTIVATE_PLAN,
    variables: { organizationId: ORG_ID, planId: PLAN_ID },
  },
];

describe('Billing resolver (e2e)', () => {
  let app: INestApplication;
  let jwt: JwtService;
  let granted: Set<string>;

  const wallet = {
    getWallet: jest.fn(),
    checkAndConsumeResource: jest.fn(),
    lockEscrowFunds: jest.fn(),
    releaseEscrowFunds: jest.fn(),
  };
  const ledger = { getLedger: jest.fn() };
  const plan = { activatePlan: jest.fn() };
  const invoice = { createInvoice: jest.fn() };
  const checkPermission = jest.fn(
    async ({ permission }: { permission: string }) => ({
      success: { hasPermission: granted.has(permission) },
    }),
  );

  beforeAll(async () => {
    jwt = new JwtService({ secret: SECRET });

    const moduleRef = await Test.createTestingModule({
      imports: [
        GraphQLModule.forRoot<ApolloDriverConfig>({
          driver: ApolloDriver,
          autoSchemaFile: true,
        }),
      ],
      providers: [
        BillingResolver,
        BillingService,
        { provide: WalletGrpcService, useValue: wallet },
        { provide: LedgerGrpcService, useValue: ledger },
        { provide: PlanGrpcService, useValue: plan },
        { provide: InvoiceGrpcService, useValue: invoice },
        GqlAuthGuard,
        PermissionGuard,
        Reflector,
        { provide: JwtService, useValue: jwt },
        {
          provide: ConfigService,
          useValue: { getOrThrow: () => SECRET },
        },
        {
          provide: AccountService,
          useValue: {
            getCurrentAccount: jest.fn(async () => ({
              success: { account: ACCOUNT_ID, email: '' },
            })),
          },
        },
        {
          provide: ORGANIZATION_SERVICE_NAME,
          useValue: {
            getService: () => ({ checkPermission }),
          } as unknown as ClientGrpc,
        },
      ],
    })
      // Per-method throttling is covered by gateway-level tests; the resolver
      // spec focuses on auth, permissions, validation and service mapping.
      .overrideGuard(GqlThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(() => {
    granted = new Set();
    jest.clearAllMocks();
  });

  function token(expiresIn = 3600): string {
    return `Bearer ${jwt.sign({ sub: ACCOUNT_ID, account: ACCOUNT_ID }, { expiresIn })}`;
  }

  async function gql(
    query: string,
    variables?: Record<string, unknown>,
    options: { authorization?: string; orgId?: string } = {},
  ) {
    const req = request(app.getHttpServer()).post('/graphql');
    if (options.authorization) {
      req.set('Authorization', options.authorization);
    }
    if (options.orgId) {
      req.set('X-Org-Id', options.orgId);
    }
    return req.send({ query, variables });
  }

  function allowed(...permissions: string[]) {
    granted = new Set(permissions);
  }

  describe('authentication', () => {
    it.each(OPERATIONS)(
      'rejects $name without a token',
      async ({ query, variables }) => {
        const response = await gql(query, variables);

        expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
      },
    );

    it('rejects an invalid token', async () => {
      const response = await gql(GET_WALLET, OPERATIONS[0].variables, {
        authorization: 'Bearer not-a-jwt',
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
    });

    it('rejects an expired token', async () => {
      const response = await gql(GET_WALLET, OPERATIONS[0].variables, {
        authorization: token(-60),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Unauthorized');
    });
  });

  describe('permissions', () => {
    it.each(OPERATIONS)(
      'rejects $name when the role has no Billing* permission',
      async ({ query, variables }) => {
        allowed();
        const response = await gql(query, variables, {
          authorization: token(),
          orgId: ORG_ID,
        });

        expect(response.body.errors?.[0]?.message).toBe(
          'Insufficient permissions',
        );
      },
    );

    it('allows BillingDeposit to create invoices but not release escrow', async () => {
      allowed('BillingDeposit');
      invoice.createInvoice.mockResolvedValue({
        invoiceId: 'invoice-1',
        payAddress: 'bc1qexample',
        payAmountCents: 100,
        paymentId: 'payment-1',
      });

      const created = await gql(
        CREATE_INVOICE,
        OPERATIONS[5].variables,
        { authorization: token(), orgId: ORG_ID },
      );
      expect(created.body.data.createInvoice.invoiceId).toBe('invoice-1');

      const payout = await gql(RELEASE_ESCROW, OPERATIONS[4].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });
      expect(payout.body.errors?.[0]?.message).toBe(
        'Insufficient permissions',
      );
      expect(wallet.releaseEscrowFunds).not.toHaveBeenCalled();
    });
  });

  describe('validation', () => {
    it('rejects a missing required argument before the resolver runs', async () => {
      const response = await gql(
        `query { getWallet(resourceTypes: ["CmsPosts"]) { entries { resourceType } } }`,
      );

      expect(response.body.errors?.[0]?.message).toMatch(
        /argument "organizationId"/,
      );
    });

    it('rejects a non-integer Int argument', async () => {
      const response = await gql(
        `query { getLedger(organizationId: "${ORG_ID}", fromUnix: 0, toUnix: 1, limit: "ten") { entries { id } } }`,
      );

      expect(response.body.errors?.[0]?.message).toMatch(
        /Int cannot represent non-integer value/,
      );
    });
  });

  describe('service errors', () => {
    it('maps a missing plan to the domain error instead of a 500', async () => {
      allowed('BillingDeposit');
      plan.activatePlan.mockRejectedValueOnce({
        code: status.NOT_FOUND,
        message: 'Plan not found',
      });

      const response = await gql(ACTIVATE_PLAN, OPERATIONS[6].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors?.[0]?.message).toBe('Plan not found');
    });
  });

  describe('happy paths', () => {
    it('getWallet returns entries from the wallet service', async () => {
      allowed('BillingView');
      wallet.getWallet.mockResolvedValue({
        entries: [
          {
            resourceType: 'CmsPosts',
            availableAmount: 5,
            lockedAmount: 0,
            expiresAtUnix: 1_700_000_000,
          },
        ],
      });

      const response = await gql(GET_WALLET, OPERATIONS[0].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.getWallet.entries).toEqual([
        {
          resourceType: 'CmsPosts',
          availableAmount: 5,
          lockedAmount: 0,
          expiresAtUnix: 1_700_000_000,
        },
      ]);
      expect(wallet.getWallet).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        resourceTypes: ['CmsPosts'],
      });
    });

    it('getLedger returns entries from the ledger service', async () => {
      allowed('BillingView');
      ledger.getLedger.mockResolvedValue({
        entries: [
          {
            id: 'ledger-1',
            type: 'Credit',
            resourceType: 'USD',
            amount: 100,
            createdAtUnix: 1_700_000_000,
            relatedTaskId: TASK_ID,
            relatedInvoiceId: '',
          },
        ],
      });

      const response = await gql(GET_LEDGER, OPERATIONS[1].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.getLedger.entries[0].id).toBe('ledger-1');
      expect(ledger.getLedger).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        fromUnix: 0,
        toUnix: 1,
        limit: 10,
      });
    });

    it('checkAndConsumeResource maps to the wallet service', async () => {
      allowed('BillingView');
      wallet.checkAndConsumeResource.mockResolvedValue({
        allowed: true,
        chargingMode: 'PayAsYouGo',
        reason: 'OK',
      });

      const response = await gql(
        CHECK_AND_CONSUME,
        OPERATIONS[2].variables,
        { authorization: token(), orgId: ORG_ID },
      );

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.checkAndConsumeResource.allowed).toBe(true);
      expect(wallet.checkAndConsumeResource).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        resourceType: 'CmsPosts',
        amount: 1,
        idempotencyKey: undefined,
      });
    });

    it('lockEscrowFunds maps to the wallet service', async () => {
      allowed('BillingDeposit');
      wallet.lockEscrowFunds.mockResolvedValue({
        locked: true,
        escrowTransactionId: 'escrow-1',
      });

      const response = await gql(LOCK_ESCROW, OPERATIONS[3].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(
        response.body.data.lockEscrowFunds.escrowTransactionId,
      ).toBe('escrow-1');
      expect(wallet.lockEscrowFunds).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        taskId: TASK_ID,
        resourceType: 'USD',
        totalAmountCents: 100,
        idempotencyKey: undefined,
      });
    });

    it('releaseEscrowFunds maps to the wallet service with BillingWithdraw', async () => {
      allowed('BillingWithdraw');
      wallet.releaseEscrowFunds.mockResolvedValue({
        paid: true,
        payoutTransactionId: 'payout-1',
      });

      const response = await gql(RELEASE_ESCROW, OPERATIONS[4].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.releaseEscrowFunds.paid).toBe(true);
      expect(wallet.releaseEscrowFunds).toHaveBeenCalledWith({
        taskId: TASK_ID,
        executorId: EXECUTOR_ID,
        amountCents: 100,
        platformFeeCents: 10,
        idempotencyKey: undefined,
      });
    });

    it('createInvoice maps to the invoice service with BillingDeposit', async () => {
      allowed('BillingDeposit');
      invoice.createInvoice.mockResolvedValue({
        invoiceId: 'invoice-1',
        payAddress: 'bc1qexample',
        payAmountCents: 100,
        paymentId: 'payment-1',
      });

      const response = await gql(CREATE_INVOICE, OPERATIONS[5].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.createInvoice.paymentId).toBe('payment-1');
      expect(invoice.createInvoice).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        planId: PLAN_ID,
        amountCents: 100,
        payCurrency: 'usd',
        idempotencyKey: undefined,
      });
    });

    it('activatePlan maps to the plan service with BillingDeposit', async () => {
      allowed('BillingDeposit');
      plan.activatePlan.mockResolvedValue({
        subscriptionId: 'subscription-1',
        granted: [
          {
            resourceType: 'CmsPosts',
            volume: 10,
            expiresAtUnix: 1_700_000_000,
          },
        ],
      });

      const response = await gql(ACTIVATE_PLAN, OPERATIONS[6].variables, {
        authorization: token(),
        orgId: ORG_ID,
      });

      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.activatePlan.subscriptionId).toBe(
        'subscription-1',
      );
      expect(plan.activatePlan).toHaveBeenCalledWith({
        organizationId: ORG_ID,
        planId: PLAN_ID,
      });
    });
  });
});
