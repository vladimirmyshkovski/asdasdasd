// Global type declarations for payment-service
declare module 'ox' {
  export class Errors extends Error {
    cause: unknown;
  }
  export const Bytes: any;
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
  export const ox: any;
  export default ox;
}

declare module 'ox/webauthn' {
  export const Registration: any;
  export const Authentication: any;
  export const Authenticator: any;
}

declare module 'ox/core/Errors' {
  export class Errors extends Error {
    cause: unknown;
  }
}

declare module 'ox/core/Bytes' {
  export class Bytes {
    static from(value: string | Uint8Array): Bytes;
    static random(length: number): Bytes;
  }
}

declare module 'ox/core/Secp256k1' {
  export const Secp256k1: any;
}

declare module 'ox/core/Signature' {
  export const Signature: any;
}

declare module 'ox/core/Hash' {
  export const Hash: any;
}

declare module 'ox/core/Hex' {
  export const Hex: any;
}

declare module 'ox/tempo/TxEnvelopeTempo' {
  export interface TxEnvelopeTempo {}
}

declare module 'ox/tempo/SignatureEnvelope' {
  export interface SignatureEnvelope<T = bigint> {
    r: T;
    s: T;
    yParity?: number;
    v?: number;
  }
}

declare module '@wagmi/core' {
  export const http: any;
  export function createConfig(config: any): any;
}

declare module '@wagmi/core/chains' {
  export const mainnet: any;
  export const sepolia: any;
}

declare module '@wagmi/core/codegen' {
  export const createReadContract: any;
  export const createWriteContract: any;
  export const createSimulateContract: any;
  export const createWatchContractEvent: any;
}

// Type for globalThis.crypto
interface Crypto {
  subtle: any;
  getRandomValues(buffer: Uint8Array): Uint8Array;
}

declare var crypto: Crypto;