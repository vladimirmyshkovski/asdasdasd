CREATE MIGRATION m1qprynj3m6kya2kbkbm6h2znbt24sqlycwium734s3rhzi5efem3a
    ONTO m1f6iycjicqmaqviaatcxzndrpdhzbcf7gxct3wparoeuz3xq2wxvq
{
  ALTER TYPE default::PublicationActionOrder {
      ALTER PROPERTY amountId {
          SET default := (std::to_uuid(std::to_bytes('501daf92-4e44-4854-b50a-fc9e247f1fe3')));
          SET REQUIRED USING (<std::uuid>{'501daf92-4e44-4854-b50a-fc9e247f1fe3'});
      };
  };
};
