CREATE MIGRATION m1hsrnqoj2fvf2tf5ea434kiduo7fnopakrnu7v7kyzp7azmi6cy7a
    ONTO m1xz23gklen2slhvtkthdpdrpaw6wymsaxhmci73vqduvp4dyba7ka
{
  ALTER TYPE default::Publication {
      DROP LINK orders;
  };
  ALTER TYPE default::PublicationEmojisOrder {
      ALTER LINK publication {
          RESET readonly;
          SET OWNED;
          RESET CARDINALITY;
          SET REQUIRED;
          SET TYPE default::Publication;
      };
  };
  ALTER TYPE default::PublicationJoinsOrder {
      ALTER LINK publication {
          RESET readonly;
          SET OWNED;
          RESET CARDINALITY;
          SET REQUIRED;
          SET TYPE default::Publication;
      };
  };
  ALTER TYPE default::PublicationViewsOrder {
      ALTER LINK publication {
          RESET readonly;
          SET OWNED;
          RESET CARDINALITY;
          SET REQUIRED;
          SET TYPE default::Publication;
      };
  };
  ALTER TYPE default::PublicationActionOrder {
      DROP LINK publication;
  };
};
