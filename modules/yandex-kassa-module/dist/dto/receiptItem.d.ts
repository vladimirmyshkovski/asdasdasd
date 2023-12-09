import { Amount } from './amount';
import { MarkQuantity } from './markQuantity';
export declare class ReceiptItem {
    description: string;
    amount: Amount;
    vat_code: number;
    quantity: string;
    measure?: string;
    mark_quantity?: MarkQuantity;
    payment_subject?: string;
    payment_mode?: 'full_payment' | string;
    country_of_origin_code?: 'RU' | string;
    customs_declaration_number?: string;
    excise?: string;
    product_code?: string;
    mark_code_info?: string;
}
