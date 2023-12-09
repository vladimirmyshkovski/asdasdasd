import { Card } from './card';
export declare class PaymentMethod {
    type: 'bank_card' | 'alfabank' | string;
    id?: string;
    saved?: boolean;
    title?: string;
    card?: Card;
    login?: string;
}
