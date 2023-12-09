import { IsString } from "class-validator";

export class Card {
  @IsString()
  first6: string;

  @IsString()
  last4: string;

  @IsString()
  expiry_month: string;

  @IsString()
  expiry_year: string;

  @IsString()
  card_type: string;

  @IsString()
  issuer_country: string;

  @IsString()
  issuer_name: string;
}
