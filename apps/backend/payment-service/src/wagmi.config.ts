// import { defineConfig } from '@wagmi/cli';
// import { etherscan } from '@wagmi/cli/plugins';
import { erc20Abi } from 'viem';
// import { mainnet, sepolia } from '@wagmi/core/chains';
// import { actions } from '@wagmi/cli/plugins';

const { defineConfig } = require('@wagmi/cli');
const { etherscan } = require('@wagmi/cli/plugins');
const { mainnet, sepolia } = require('@wagmi/core/chains');
const { actions } = require('@wagmi/cli/plugins');

export default defineConfig({
  out: 'gateway/gateway.generated.ts',
  contracts: [
    {
      name: 'erc20',
      abi: erc20Abi,
    },
  ],
  plugins: [
    etherscan({
      apiKey: process.env.ETHERSCAN_API_KEY ?? '',
      chainId: process.env.NODE_ENV?.startsWith('dev')
        ? sepolia.id
        : mainnet.id,
      contracts: [
        {
          name: 'EnsRegistry',
          address: {
            [mainnet.id]: '0x314159265dd8dbb310642f98f50c066173c1259b',
            [sepolia.id]: '0x1c7D4B196Cb0C7B01d743Fbc6116a902379C7238', // '0x112234455c3a32fd11230c42e7bccd4a84e02010',
          },
        },
      ],
    }),
    actions(),
  ],
});
