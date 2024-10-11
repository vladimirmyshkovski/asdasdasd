select sum((
  (
  select PaymentOperation { 
    amount: { 
      value  
    } 
  } filter .to = <uuid>$account
 ).amount.value
))
