CREATE MIGRATION m1ct5jwz3p2fmjgwjd2vnqwrif5g4hua2as6y4rpoowvjdpabicenq
    ONTO m1oyamztntw4gnjuoci3vdjifz3tqsrq54ttr5z2b2saiehkwxvnjq
{
  ALTER TYPE default::PaymentEvmInvoice {
      DROP TRIGGER log_update;
  };
};
