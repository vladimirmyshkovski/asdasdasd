CREATE MIGRATION m1qwpnmgkefbgw2y3nt4fmq2clr3fx3uru2vgrc4m6kg2k2mhyhata
    ONTO m1acgqdnbk5cgncrjnkxubwixvjiuwdnhey4luoxaywopuyilvjgvq
{
  ALTER TYPE default::PublicationJob {
      DROP PROPERTY endDate;
      DROP PROPERTY startDate;
  };
};
