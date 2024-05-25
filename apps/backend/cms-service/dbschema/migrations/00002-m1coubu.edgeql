CREATE MIGRATION m1coubuej2qc23wtxif3hidpsh3x2wm34ffbkkzf5nwn2juyjhjlqq
    ONTO m13ymd6avkelhubj4qmtiqa3zu736rilhy7xshvlcj56mlzkzrptka
{
  ALTER TYPE default::Publication {
      EXTENDING base::Event LAST;
      ALTER PROPERTY endAt {
          RESET OPTIONALITY;
      };
      ALTER PROPERTY startAt {
          RESET OPTIONALITY;
      };
      ALTER CONSTRAINT std::expression ON ((.startAt < .endAt)) {
          DROP OWNED;
      };
      ALTER PROPERTY endAt {
          DROP OWNED;
          RESET TYPE;
      };
      ALTER PROPERTY startAt {
          DROP OWNED;
          RESET TYPE;
      };
  };
};
