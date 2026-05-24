declare module 'ox' {
  export class Errors extends Error {
    constructor(message: string, options?: { cause?: unknown });
    cause: unknown;
    override cause: unknown;
  }
  export class Bytes {
    static from(value: string | Uint8Array): Bytes;
    static random(length: number): Bytes;
  }
  export const Secp256k1: any;
  export const Hash: any;
  export const Hex: any;
  export const Signature: any;
  export const webauthn: any;
  export const utils: any;
  export const EdDSA: any;
  export const HDWallet: any;
  export const mnemonic: any;
  export const privateKey: any;
  export const publicKey: any;
  export const transaction: any;
  export const FeeEip1559: any;
  export const FeeLegacy: any;

  export interface SignatureEnvelope<T> {
    r: T;
    s: T;
    yParity?: number;
    v?: number;
  }

  export interface TxEnvelope<T = bigint> {
    signature: SignatureEnvelope<T>;
    type: string;
    chainId?: number;
    accessList?: any[];
    authorizationList?: any[];
  }

  export const Tx: any;
}

declare module 'ox/webauthn' {
  export const Registration: any;
  export const Authentication: any;
  export const Authenticator: any;
}

declare module 'ox/core/Errors' {
  export class Errors extends Error {
    cause: unknown;
    constructor(message: string, options?: { cause?: unknown });
  }
}

declare module 'ox/core/Bytes' {
  export class Bytes {
    static from(value: string | Uint8Array): Bytes;
    static random(length: number): Bytes;
  }
}