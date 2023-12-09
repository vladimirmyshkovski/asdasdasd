import { IsString } from "class-validator";
import { Amount } from "./amount";

export class Transfer {
  @IsString()
  account_id: string;

  amount: Amount;
}
