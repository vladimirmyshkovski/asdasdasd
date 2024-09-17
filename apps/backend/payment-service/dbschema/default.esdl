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

  abstract type PaymentInvoice extending base::Timestamp, base::Event {
    payedAt: datetime;
    required privateKey: str {
      # constraint exclusive;
      default := '';
    };
    required address: str {
      # constraint exclusive;
      default := '';
    };
		required account: uuid {
      # constraint exclusive;
    }
    required amount: PaymentAmount;

    index on (.address);
    index on (.account);
    index on (.payedAt);
  }

  type PaymentEvmInvoice extending PaymentInvoice {
    confirmedAt: datetime;
		required chainId: str;
		required transactionHash: str {
      default := '';
    };

    index on (.chainId);
    index on (.transactionHash);
    index on (.confirmedAt);


  #    trigger log_update after update for each do (
  #      if (__new__.payedAt) {
  #        insert PaymentOperation {
  #          income := true,
  #          amount := __new__.amount,
  #          account:= __new__.account
  #        }
  #      }
  #
  #    );
  }

  type PaymentOperation extending base::Timestamp {
    required income: bool {
      default := true;
    };
    required amount: PaymentAmount;
    required account: uuid;
    required from: uuid {
      default := .account;
    };
    required to: uuid {
      default := .account;
    };
    required contentId: uuid {
      default := .account;
    };

    index on (.income);
    index on (.amount);
  }
}

