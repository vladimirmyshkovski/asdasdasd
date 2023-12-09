import { Amount } from './amount';
import { PaymentMethod } from './paymentMethod';
import { Confirmation } from './confirmation';
import { Receipt } from './receipt';
import { Deal } from './deal';
import { FraudData } from './fraudData';
import { Transfer } from './transfer';
import { Airline } from './airline';
import { Recipient } from './recipient';
export declare class CreatePaymentRequest {
    idempotenceKey: string;
    amount: Amount;
    description?: string;
    receipt?: Receipt;
    recipient?: Recipient;
    payment_token?: string;
    payment_method_id?: string;
    payment_method_data?: PaymentMethod;
    confirmation?: Confirmation;
    save_payment_method?: boolean;
    capture?: boolean;
    client_ip?: string;
    metadata?: string;
    airline?: Airline;
    transfers?: Transfer[];
    deal?: Deal;
    fraud_data?: FraudData;
    merchant_customer_id?: string;
}
export declare class CancellationDetails {
    party: 'yoo_money' | 'payment_network' | 'merchant';
    reason: string;
}
export declare class CreatePaymentResponse {
    id: string;
    status: 'pending' | 'waiting_for_capture' | 'succeeded' | 'canceled';
    paid: boolean;
    refundable: boolean;
    receipt_registration?: 'pending' | 'succeeded' | 'canceled';
    cancellation_details: '';
    metadata?: any;
    amount: Amount;
    income_amount?: Amount;
    description?: string;
    recipient: Recipient;
    payment_method?: PaymentMethod;
    captured_at?: string;
    created_at: string;
    expires_at?: string;
    confirmation?: Confirmation;
}
