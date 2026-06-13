select sum((
  (
  select PaymentOperation { 
    amount: { 
      value  
    } 
  } filter .from = <uuid>$account
 ).amount.value
))
