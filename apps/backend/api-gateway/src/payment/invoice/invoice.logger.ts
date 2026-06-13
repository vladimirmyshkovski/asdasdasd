import { ConsoleLogger } from '@nestjs/common';

export const logger = process.env.NODE_ENV?.startsWith('dev')
  ? new ConsoleLogger('PaymentInvoiceService')
  : new ConsoleLogger('PaymentInvoiceService');
