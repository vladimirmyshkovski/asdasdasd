CREATE MIGRATION m1sgu46wpga6lxj5e6kqur6etj24zi7qpo5rkrbjrdcggvgudluonq
    ONTO m1y3ar7z27ukgrso4ge4l2mzvzicar7v6y6t5pt36x6tuhxyvvwdxq
{
  ALTER TYPE default::Plan {
      CREATE LINK plannedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Planned)
      );
      CREATE PROPERTY plannedPublicationsCount := (std::count(.plannedPublications));
  };
};
