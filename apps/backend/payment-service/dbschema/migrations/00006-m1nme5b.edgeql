CREATE MIGRATION m1nme5bg3ukuj2g6veicn7ntz5he3nvpp5kj5zg4cre4ypxnd3gvtq
    ONTO m1ueyh2i6ywaowfejdejdfmxhpvuulxl6ihvr23gfb4ba2zylbqnya
{
  ALTER TYPE default::PaymentPlan {
      DROP LINK bills;
  };
  ALTER TYPE default::PaymentBill RENAME TO default::PaymentInvoice;
  ALTER TYPE default::PaymentEvmBill RENAME TO default::PaymentEvmInvoice;
  ALTER TYPE default::PaymentPlan {
      CREATE MULTI LINK invoices := (.<plan[IS default::PaymentInvoice]);
  };
};
