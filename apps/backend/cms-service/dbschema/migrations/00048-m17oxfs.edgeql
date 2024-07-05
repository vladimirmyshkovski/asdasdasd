CREATE MIGRATION m17oxfsc6mrwyqpp4i5uqo6ziireueit73dkgpjvqnunph3e7apxsa
    ONTO m1qwpnmgkefbgw2y3nt4fmq2clr3fx3uru2vgrc4m6kg2k2mhyhata
{
  ALTER TYPE default::PublicationJob {
      ALTER PROPERTY jobId {
          SET TYPE std::str USING (<std::str>.jobId);
      };
  };
};
