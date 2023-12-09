import { Customer } from "./customer";
import { ReceiptItem } from "./receiptItem";

export class Receipt {
  customer?: Customer;
  items: ReceiptItem[];
}
