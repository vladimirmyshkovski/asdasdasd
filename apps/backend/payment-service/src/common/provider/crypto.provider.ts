import { Injectable, LoggerService } from '@nestjs/common';
import { privateKeyToAccount } from 'viem/accounts';
import { secp256k1 } from '@noble/curves/secp256k1';

@Injectable()
export class PaymentCryptoProvider {
  private readonly logger: LoggerService;

  private async generatePrivateKey() {
    const privateKey = Buffer.from(secp256k1.utils.randomPrivateKey()).toString(
      'hex',
    ) as `0x${string}`;
    return privateKey;
  }

  async privateKeyToAccount(privateKey: `0x${string}`) {
    const account = privateKeyToAccount(privateKey);
    console.log('account', account);
    console.log('privateKey', privateKey);
    return account;
  }

  async generateKeypair() {
    const privateKey = await this.generatePrivateKey();
    const account = await this.privateKeyToAccount(`0x${privateKey}`);
    return { privateKey, ...account };
  }
}
