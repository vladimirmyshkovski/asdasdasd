CREATE MIGRATION m1qlxchy3lyy6ilcnwxqqtyf6nra53ainc74eslwy2f336kdkw5lwa
    ONTO m1zgu7bq34neqtymukub7675rax5r255qjqvjepyfcu7yuicas3yyq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE LINK price: default::PaymentAmount;
  };
};
