with 
income := ((select sum((
  (
  select PaymentOperation { 
    amount: { 
      value  
    } 
  } filter .to = <uuid>$account
 ).amount.value
)))),
outcome := ((select sum((
  (
  select PaymentOperation { 
    amount: { 
      value  
    } 
  } filter .from = <uuid>$account
 ).amount.value
))))
select ((income - outcome))
