CREATE MIGRATION m1l37kg26ihs5la6jx2qjtw3elcbkoupcow23yje5tmhyvz6vsgoba
    ONTO m1acgqdnbk5cgncrjnkxubwixvjiuwdnhey4luoxaywopuyilvjgvq
{
  ALTER TYPE default::PublicationJob {
      DROP PROPERTY endDate;
      ALTER PROPERTY jobId {
          SET TYPE std::str USING (<std::str>.jobId);
      };
      DROP PROPERTY startDate;
  };
};
