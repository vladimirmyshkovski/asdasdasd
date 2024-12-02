CREATE MIGRATION m1pd3tsfrnmymtq766tjv6szr4oow76d6chqkytblsosnjdmifbsha
    ONTO m1sgu46wpga6lxj5e6kqur6etj24zi7qpo5rkrbjrdcggvgudluonq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY expireDate: std::datetime;
  };
};
