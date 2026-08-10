CREATE MIGRATION m1billing-plan-period
    ONTO m1billing-int64-pricing
{
  ALTER TYPE default::BillingPlan {
      CREATE REQUIRED PROPERTY period: default::BillingPeriod;
  };
};
