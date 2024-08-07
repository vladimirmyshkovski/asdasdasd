using extension ai;
module default {

  type PaymentCurrency extending base::Currency {

  }

  type PaymentAmount extending base::Amount {
    required link currency: PaymentCurrency;
  }

  type PaymentPlan {
		required name: str;
    required duration: duration;
    multi bills := .<plan[is PaymentBill];
  }

  type PaymentPlanConfiguration {
		required telegramApps: int32 {
      default := 1;
      constraint min_value(0);
      constraint max_value(100);
    }
		required telegramBots: int32 {
      default := 1;
      constraint min_value(0);
      constraint max_value(100);
    }
		required telegramChannels: int32 {
      default := 5;
      constraint min_value(0);
      constraint max_value(1000);
    }

		required cmsPlans: int32 {
      default := 5;
      constraint min_value(0);
      constraint max_value(1000);
    }
		required cmsPubliations: int32 {
      default := 1000;
      constraint min_value(0);
      constraint max_value(1000000000);
    }
  }

  abstract type PaymentBill extending base::Timestamp, base::Event {
    payedAt: datetime;
		required account: uuid {
      constraint exclusive;
    }
    required amount: PaymentAmount;
    required plan: PaymentPlan;
    active := .payedAt + .plan.duration < datetime_of_statement() + .plan.duration;
  }

  type PaymentEvmBill extending PaymentBill {
		required chainId: str;
		txHash: str;
  }
}
