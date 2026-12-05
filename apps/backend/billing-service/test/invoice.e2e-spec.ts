import { ResourceType, TransactionType, TransactionStatus } from '../src/common/enums';
import { InvoiceService } from '../src/invoice/invoice.service';
import { NowPaymentsService } from '../src/nowpayments/nowpayments.service';
import { buildBillingTestModule as buildBillingTestApp, uuid } from './helpers/test-app';
import type { BillingTestApp } from './helpers/test-app';

describe('InvoiceService (e2e, mocked Gel + NowPayments)', () => {
  let app: BillingTestApp;
  let invoiceService: InvoiceService;
  let npCreate: jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  beforeAll(async () => {
    npCreate = jest.fn().mockResolvedValue({
      id: 'np-default',
      payment_url: 'https://nowpayments.io/pay/np-default',
    });

    const { builder, mocks } = buildBillingTestApp();
    const module = await builder
      .overrideProvider(NowPaymentsService)
      .useValue({
        createPaymentInvoice: npCreate,
        verifyWebhookSignature: jest.fn().mockReturnValue(true),
      })
      .compile();
    app = {
      module,
      mocks,
      walletDb: mocks.walletDb,
      ledgerDb: mocks.ledgerDb,
      invoiceDb: mocks.invoiceDb,
      planDb: mocks.planDb,
      idempotencyDb: mocks.idempotencyDb,
    };
    invoiceService = module.get(InvoiceService);
  });

  afterAll(async () => {
    await app.module.close();
  });

  describe('createInvoice', () => {
    it('creates invoice via NowPayments and caches idempotency key', async () => {
      const orgId = uuid();
      const invoiceId = uuid();
      const npInvoiceId = 'np-12345';
      const npPaymentUrl = 'https://nowpayments.io/pay/np-12345';
      const idempotencyKey = uuid();

      app.invoiceDb.createInvoice.mockResolvedValue({
        id: invoiceId,
        organizationId: orgId,
        amountCents: 5000,
        currencyCode: 'USDT',
        status: 'Pending',
        planId: null,
        nowpaymentsInvoiceId: null,
        nowpaymentsPaymentUrl: null,
        nowpaymentsStatus: null,
      } as never);
      npCreate.mockResolvedValueOnce({
        id: npInvoiceId,
        payment_url: npPaymentUrl,
      });
      app.mocks.idempotencyDb.findActiveKey.mockResolvedValueOnce(null);

      const result = await invoiceService.createInvoice(
        orgId,
        null,
        5000,
        'usdt',
        idempotencyKey,
      );

      expect(result.invoiceId).toBe(invoiceId);
      expect(result.payAddress).toBe(npPaymentUrl);
      expect(result.payAmountCents).toBe(5000);
      expect(npCreate).toHaveBeenCalledWith({
        amount: 50,
        currency: 'usdt',
        orderId: invoiceId,
        description: `Billing invoice ${invoiceId}`,
      });
      expect(app.mocks.idempotencyDb.storeKey).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: orgId,
          key: idempotencyKey,
          responseJson: expect.stringContaining(invoiceId),
        }),
      );
    });

    it('returns cached response when same idempotency key is replayed', async () => {
      const orgId = uuid();
      const idempotencyKey = uuid();
      const cached = {
        invoiceId: 'cached-invoice-id',
        payAddress: 'cached-url',
        payAmountCents: 1000,
        paymentId: 'cached-payment',
      };

      app.mocks.idempotencyDb.findActiveKey.mockResolvedValueOnce({
        responseJson: JSON.stringify(cached),
      });

      const result = await invoiceService.createInvoice(
        orgId,
        null,
        1000,
        'usdt',
        idempotencyKey,
      );

      expect(result).toEqual(cached);
      expect(app.invoiceDb.createInvoice).not.toHaveBeenCalled();
      expect(npCreate).not.toHaveBeenCalled();
      expect(app.mocks.idempotencyDb.storeKey).not.toHaveBeenCalled();
    });
  });

  describe('processNowPaymentsWebhook (§12 Bug 1)', () => {
    it('credits wallet + inserts Completed Credit ledger entry on invoice_paid', async () => {
      const invoiceId = uuid();
      const orgId = uuid();
      const amountCents = 5000;

      app.invoiceDb.getInvoiceById.mockResolvedValue({
        id: invoiceId,
        organizationId: orgId,
        amountCents,
        currencyCode: 'USDT',
        status: 'Paid',
        planId: null,
        nowpaymentsInvoiceId: 'np-1',
        nowpaymentsPaymentUrl: 'https://nowpayments.io/pay/np-1',
        nowpaymentsStatus: 'invoice_paid',
      } as never);
      app.walletDb.getWalletByOrganizationId.mockResolvedValue({
        id: uuid(),
        organizationId: orgId,
        balancesJson: JSON.stringify({ [ResourceType.USD]: 100 }),
        planId: null,
        planExpiresAt: new Date(),
        isActive: true,
      } as never);
      app.invoiceDb.markInvoicePaid.mockResolvedValue({ id: invoiceId });
      app.walletDb.updateWalletBalances.mockResolvedValue(undefined);
      app.ledgerDb.createLedgerEntry.mockResolvedValue(undefined);

      const result = await invoiceService.processNowPaymentsWebhook({
        invoiceId,
        paymentStatus: 'invoice_paid',
        paymentId: 'np-1',
      });

      expect(result.received).toBe(true);
      expect(app.invoiceDb.markInvoicePaid).toHaveBeenCalledWith(invoiceId);
      expect(app.walletDb.updateWalletBalances).toHaveBeenCalledTimes(1);
      const callArgs = app.walletDb.updateWalletBalances.mock.calls[0];
      expect(callArgs[0]).toBeDefined();
      const newBalances = JSON.parse(callArgs[1] as string);
      expect(newBalances[ResourceType.USD]).toBe(5100);

      expect(app.ledgerDb.createLedgerEntry).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: orgId,
          transactionType: TransactionType.Credit,
          amountCents,
          resourceType: ResourceType.USD,
          status: TransactionStatus.Completed,
          currentBalanceCents: 5100,
        }),
      );
    });

    it('creates wallet when invoice_paid but wallet does not exist yet', async () => {
      const invoiceId = uuid();
      const orgId = uuid();
      const newWalletId = uuid();

      app.invoiceDb.getInvoiceById.mockResolvedValue({
        id: invoiceId,
        organizationId: orgId,
        amountCents: 1000,
        currencyCode: 'USDT',
        status: 'Paid',
        planId: null,
      } as never);
      app.walletDb.getWalletByOrganizationId
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: newWalletId,
          organizationId: orgId,
          balancesJson: '{}',
          planId: null,
          planExpiresAt: new Date(),
          isActive: true,
        } as never);
      app.invoiceDb.markInvoicePaid.mockResolvedValue({ id: invoiceId });
      app.walletDb.createWallet.mockResolvedValue(undefined);
      app.walletDb.updateWalletBalances.mockResolvedValue(undefined);
      app.ledgerDb.createLedgerEntry.mockResolvedValue(undefined);

      await invoiceService.processNowPaymentsWebhook({
        invoiceId,
        paymentStatus: 'invoice_paid',
        paymentId: 'np-1',
      });

      expect(app.walletDb.createWallet).toHaveBeenCalledWith(orgId);
      const callArgs = app.walletDb.updateWalletBalances.mock.calls[0];
      expect(JSON.parse(callArgs[1] as string)[ResourceType.USD]).toBe(1000);
    });

    it('credits the wallet only once when invoice_paid is replayed', async () => {
      const invoiceId = uuid();
      app.invoiceDb.markInvoicePaid.mockResolvedValue(null);

      const result = await invoiceService.processNowPaymentsWebhook({
        invoiceId,
        paymentStatus: 'invoice_paid',
        paymentId: 'np-1',
      });

      expect(result).toEqual({ received: true, status: 'duplicate' });
      expect(app.invoiceDb.markInvoicePaid).toHaveBeenCalledWith(invoiceId);
      expect(app.walletDb.updateWalletBalances).not.toHaveBeenCalled();
      expect(app.ledgerDb.createLedgerEntry).not.toHaveBeenCalled();
    });

    it('does NOT credit wallet on invoice_waiting (still pending)', async () => {
      const invoiceId = uuid();
      app.invoiceDb.updateInvoiceStatus.mockResolvedValue(undefined);

      await invoiceService.processNowPaymentsWebhook({
        invoiceId,
        paymentStatus: 'invoice_waiting',
        paymentId: 'np-1',
      });

      expect(app.invoiceDb.updateInvoiceStatus).toHaveBeenCalledWith(
        invoiceId,
        'Pending',
      );
      expect(app.walletDb.updateWalletBalances).not.toHaveBeenCalled();
      expect(app.ledgerDb.createLedgerEntry).not.toHaveBeenCalled();
    });

    it('does NOT credit wallet on invoice_cancelled', async () => {
      const invoiceId = uuid();
      app.invoiceDb.updateInvoiceStatus.mockResolvedValue(undefined);

      await invoiceService.processNowPaymentsWebhook({
        invoiceId,
        paymentStatus: 'invoice_cancelled',
        paymentId: 'np-1',
      });

      expect(app.invoiceDb.updateInvoiceStatus).toHaveBeenCalledWith(
        invoiceId,
        'Cancelled',
      );
      expect(app.walletDb.updateWalletBalances).not.toHaveBeenCalled();
    });

    it('handles missing invoiceId gracefully (return ignored)', async () => {
      const result = await invoiceService.processNowPaymentsWebhook({
        invoiceId: '',
        paymentStatus: 'invoice_paid',
        paymentId: 'np-1',
      });

      expect(result).toEqual({ received: true, status: 'ignored' });
      expect(app.invoiceDb.updateInvoiceStatus).not.toHaveBeenCalled();
    });
  });
});
