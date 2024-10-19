CREATE MIGRATION m1y3ar7z27ukgrso4ge4l2mzvzicar7v6y6t5pt36x6tuhxyvvwdxq
    ONTO m1wt3tlpqdhymhny6yiqpbnfcdidgs5zkzk5h5ml2pac3yk4nuojta
{
  ALTER TYPE default::Plan {
      DROP PROPERTY planedPublicationsCount;
      DROP LINK planedPublications;
  };
  ALTER SCALAR TYPE default::PublicationStatus EXTENDING enum<Archived, Created, Planned, Published>;
};
