CREATE MIGRATION m1ssl2h3xgnhblq47grwa3ytthhl246ajjh24dca2i4xqkcp7d6t4q
    ONTO m1agzrqvr2ymht52xgfb5cz2n2hoquia7irmhwuc2ertniizs5zg7q
{
  ALTER TYPE default::PaymentInvoice {
      DROP PROPERTY active;
  };
  ALTER TYPE default::PaymentPlan {
      DROP LINK invoices;
  };
  ALTER TYPE default::PaymentInvoice {
      DROP LINK plan;
  };
};
