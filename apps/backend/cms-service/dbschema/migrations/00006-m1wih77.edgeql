CREATE MIGRATION m1wih773telyoj6tsgsalsz7hqpo4qefu7e6nq7phpqrilracnedrq
    ONTO m1hsrnqoj2fvf2tf5ea434kiduo7fnopakrnu7v7kyzp7azmi6cy7a
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE REQUIRED LINK publication: default::Publication {
          SET REQUIRED USING (<default::Publication>{});
      };
  };
  ALTER TYPE default::Publication {
      CREATE MULTI LINK orders := (.<publication[IS default::PublicationActionOrder]);
  };
  ALTER TYPE default::PublicationActionOrderExecution {
      CREATE REQUIRED LINK order: default::PublicationActionOrder {
          SET REQUIRED USING (<default::PublicationActionOrder>{});
      };
  };
  ALTER TYPE default::PublicationEmojisOrder {
      DROP LINK executions;
  };
  ALTER TYPE default::PublicationJoinsOrder {
      DROP LINK executions;
  };
  ALTER TYPE default::PublicationViewsOrder {
      DROP LINK executions;
  };
  ALTER TYPE default::PublicationActionOrder {
      CREATE MULTI LINK executions := (.<order[IS default::PublicationActionOrderExecution]);
  };
  ALTER TYPE default::PublicationEmojisOrder {
      ALTER LINK publication {
          RESET CARDINALITY;
          RESET OPTIONALITY;
          DROP OWNED;
          RESET TYPE;
      };
  };
  ALTER TYPE default::PublicationJoinsOrder {
      ALTER LINK publication {
          RESET CARDINALITY;
          RESET OPTIONALITY;
          DROP OWNED;
          RESET TYPE;
      };
  };
  ALTER TYPE default::PublicationViewsOrder {
      ALTER LINK publication {
          RESET CARDINALITY;
          RESET OPTIONALITY;
          DROP OWNED;
          RESET TYPE;
      };
  };
  DROP TYPE default::PublicationEmojisOrderExecution;
  DROP TYPE default::PublicationJoinsOrderExecution;
  DROP TYPE default::PublicationViewsOrderExecution;
};
