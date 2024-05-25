CREATE MIGRATION m1ndyidfmf6t2juacnyzrggcojjifyh6ifscldhdcqpjumbbvbpgjq
    ONTO m15m4qbefb6pnlmgekmak6332gtbwt3ri2ckpdbejl55qyji4fm6sa
{
  ALTER TYPE default::Content EXTENDING base::SoftDeleteble LAST;
};
