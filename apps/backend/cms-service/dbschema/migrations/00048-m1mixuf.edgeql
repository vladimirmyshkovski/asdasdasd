CREATE MIGRATION m1mixufg77ahrbwghgvl3ke7iu77vdmsat6rru3pdexggrtvkef5rq
    ONTO m1l37kg26ihs5la6jx2qjtw3elcbkoupcow23yje5tmhyvz6vsgoba
{
  ALTER TYPE default::Plan {
      ALTER PROPERTY channel {
          RENAME TO channelId;
      };
  };
  ALTER TYPE default::Publication {
      ALTER PROPERTY channel {
          RENAME TO channelId;
      };
  };
};
