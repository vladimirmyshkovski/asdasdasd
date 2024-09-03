CREATE MIGRATION m1nt222i5g2czecmfj3jgorek4du2l6roxut22puhsd3cnau4eohya
    ONTO m1la7suslxv5uhvfunjtkwi53rpjqicpxsz5yqbebrmsftpd2v4gjq
{
  ALTER TYPE default::PublicationActionOrderExecution {
      ALTER LINK order {
          RESET OPTIONALITY;
      };
      DROP LINK price;
  };
};
