export enum ResourceType {
  USD = 'USD',
  CmsGroups = 'CmsGroups',
  CmsPosts = 'CmsPosts',
  SearchApiRequests = 'SearchApiRequests',
}

export enum TransactionType {
  Credit = 'Credit',
  Debit = 'Debit',
  EscrowLock = 'EscrowLock',
  EscrowRelease = 'EscrowRelease',
  Refund = 'Refund',
}

export enum TransactionStatus {
  Pending = 'Pending',
  Completed = 'Completed',
  Failed = 'Failed',
}

export enum PaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Partial = 'Partial',
  Cancelled = 'Cancelled',
  Expired = 'Expired',
}

export enum TaskStatus {
  Pending = 'Pending',
  Processing = 'Processing',
  Completed = 'Completed',
  Failed = 'Failed',
}

export enum ChargingMode {
  Package = 'PACKAGE',
  PayAsYouGo = 'PAY_AS_YOU_GO',
  Denied = 'DENIED',
}
