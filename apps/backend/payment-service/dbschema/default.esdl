using extension ai;
module default {
  scalar type PaymentInvoiceStatus extending enum<
    Created,
    Payed,
    Received,
    Confirmed,
    Canceled,
    Expired
  >;

  type PaymentCurrency extending base::Currency {
    required chainId: str;
    required decimalPlaces: int32;
    index on (.chainId);
  }

  type PaymentAmount extending base::Amount {
    required link currency: PaymentCurrency;
  }

  type PaymentPlan {
		required name: str;
    required duration: duration;
    required amount: PaymentAmount;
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
    required status: PaymentInvoiceStatus {
      default := PaymentInvoiceStatus.Created;
    }

    required amount: PaymentAmount;
    required privateKey: str;
    required address: str; 
		required organizationId: uuid;
    
    payedAt: datetime;

    index on (.status);
    index on (.address);
    index on (.organizationId);
    index on (.payedAt);
  }

  type PaymentEvmInvoice extending PaymentInvoice {
    confirmedAt: datetime;
		required transactionHash: str;
		
    index on (.confirmedAt);
    index on (.transactionHash);
  }

  type PaymentOperation extending base::Timestamp {
    required amount: PaymentAmount;
    required from: uuid; 
    required to: uuid; 
    
    contentId: uuid;

    index on (.amount);
    index on (.from);
    index on (.to);
  }
}
