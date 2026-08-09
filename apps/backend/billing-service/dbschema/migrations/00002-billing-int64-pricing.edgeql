CREATE MIGRATION m1billing-int64-pricing
    ONTO m1zkay2
{
  ALTER TYPE default::PlanFeature {
      ALTER PROPERTY unitPriceCents {
          SET TYPE std::int64;
      };
  };
};
