import {
  createWallet,
  getWalletByOrganizationId,
  updateWalletBalances,
} from '@edgeql/queries';
import { WalletDatabaseProvider } from '../src/wallet/providers/db.provider';

const getWallet = getWalletByOrganizationId as unknown as jest.Mock;
const create = createWallet as unknown as jest.Mock;
const update = updateWalletBalances as unknown as jest.Mock;

const wallet = (balances: Record<string, number>) => ({
  id: 'wallet-1',
  balancesJson: JSON.stringify(balances),
});

describe('WalletDatabaseProvider.applyBalanceDelta', () => {
  let tx: object;
  let transaction: jest.Mock;
  let provider: WalletDatabaseProvider;

  beforeEach(() => {
    jest.resetAllMocks();
    tx = { name: 'tx' };
    transaction = jest.fn((cb: (t: unknown) => unknown) => cb(tx));
    provider = new WalletDatabaseProvider({
      client: { transaction },
    } as never);
  });

  it('adds a credit to the resource balance inside a transaction', async () => {
    getWallet.mockResolvedValue(wallet({ USD: 100 }));

    const result = await provider.applyBalanceDelta('org-1', 'USD', 50);

    expect(transaction).toHaveBeenCalledTimes(1);
    expect(getWallet).toHaveBeenCalledWith(tx, { organization_id: 'org-1' });
    expect(update).toHaveBeenCalledWith(tx, {
      id: 'wallet-1',
      balances_json: JSON.stringify({ USD: 150 }),
    });
    expect(result).toEqual({ ok: true, walletId: 'wallet-1', balance: 150 });
  });

  it('refuses a debit that would go below zero and writes nothing', async () => {
    getWallet.mockResolvedValue(wallet({ USD: 5 }));

    const result = await provider.applyBalanceDelta('org-1', 'USD', -10);

    expect(result).toEqual({ ok: false, reason: 'insufficient' });
    expect(update).not.toHaveBeenCalled();
  });

  it('creates the wallet inside the transaction when it is missing', async () => {
    getWallet.mockResolvedValueOnce(null).mockResolvedValueOnce(wallet({}));

    const result = await provider.applyBalanceDelta('org-1', 'USD', 1000);

    expect(create).toHaveBeenCalledWith(tx, { organization_id: 'org-1' });
    expect(update).toHaveBeenCalledWith(tx, {
      id: 'wallet-1',
      balances_json: JSON.stringify({ USD: 1000 }),
    });
    expect(result).toEqual({ ok: true, walletId: 'wallet-1', balance: 1000 });
  });

  it('reports wallet_unavailable when creation does not yield a wallet', async () => {
    getWallet.mockResolvedValue(null);

    const result = await provider.applyBalanceDelta('org-1', 'USD', 10);

    expect(result).toEqual({ ok: false, reason: 'wallet_unavailable' });
    expect(update).not.toHaveBeenCalled();
  });
});
