import { Customer } from "./customer";
import { ReceiptItem } from "./receiptItem";
export declare class Receipt {
    customer?: Customer;
    items: ReceiptItem[];
}
