declare module 'ox' {
  export type ErrorOptions = { cause?: unknown };
  export class Errors extends Error {
    constructor(message: string, options?: ErrorOptions);
  }
  export class BaseError extends Error {
    details: string;
    docs?: string;
    docsPath?: string;
    shortMessage: string;
    showVersion?: boolean;
    version?: string;
    static defaultStaticOptions: object;
  }
  export class InternalError extends BaseError {}
  export class InvalidInputError extends BaseError {}
  export class ResourceNotFoundError extends BaseError {}
  export class TransactionRevertedError extends BaseError {}
  export class UserRejectedRequestError extends BaseError {}
  export const Bytes: any;
  export const EdDSA: any;
  export const errors: any;
  export const hash: any;
  export const secp256k1: any;
  export const utils: any;
  export const webauthn: any;
  export const HDWallet: any;
  export const mnemonic: any;
  export const privateKey: any;
  export const publicKey: any;
  export const signature: any;
  export const transaction: any;
  export const FeeEip1559: any;
  export const FeeLegacy: any;
  export const Hex: any;
  export const Signature: any;
  const ox: any;
  export default ox;
}