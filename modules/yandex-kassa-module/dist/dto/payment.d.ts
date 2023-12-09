import { Amount } from './amount';
import { PaymentMethod } from './paymentMethod';
import { Confirmation } from './confirmation';
import { Recipient } from './recipient';
import { ThreeDSecure } from './threeDSecure';
import { Transfer } from './transfer';
import { Deal } from './deal';
export declare class Payment {
    id: string;
    status: 'pending' | 'waiting_for_capture' | 'succeeded' | 'canceled';
    amount: Amount;
    income_amount?: Amount;
    description?: string;
    recipient: Recipient;
    payment_method?: PaymentMethod;
    captured_at?: string;
    created_at: string;
    expires_at?: string;
    confirmation?: Confirmation;
    test: boolean;
    refunded_amount: Amount;
    paid: boolean;
    refundable: boolean;
    receipt_registration?: 'pending' | 'succeeded' | 'canceled';
    metadata?: {
        [x: string]: any;
    };
    cancellation_details: {
        [x: string]: any;
    };
    authorization_details: string;
}
export declare class authorizationDetails {
    rrn?: string;
    auth_code?: string;
    three_d_secure: ThreeDSecure;
    transfers?: Transfer[];
    deal?: Deal;
    merchant_customer_id?: string;
}
