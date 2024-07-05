CREATE MIGRATION m1acgqdnbk5cgncrjnkxubwixvjiuwdnhey4luoxaywopuyilvjgvq
    ONTO m16uvupon46yqcifunpxyn27iftr663gzghsbm6bln7dpvayvbeuiq
{
  ALTER TYPE default::PublicationJob {
      ALTER PROPERTY endDate {
          SET default := (std::datetime_of_statement());
      };
      ALTER PROPERTY startDate {
          SET default := (std::datetime_of_statement());
      };
  };
};
