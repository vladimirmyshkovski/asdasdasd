CREATE MIGRATION m14meywxgqpwjotz6bq3lmin2wrajp23anljqgabovi4wdwuesb5xa
    ONTO m15jrd3cqwz2omrhivubuju5bpiozbak3rlb6uhim4brva3uo5ktra
{
  ALTER TYPE default::Content EXTENDING base::SoftDeleteble LAST;
};
