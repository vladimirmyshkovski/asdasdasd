CREATE MIGRATION m1d7bu5zd2iwjqdng542qnkxcvwaddzg42wvzkj25smdjru6a6yiva
    ONTO m1z4ikwyx7v4ubl43ri4wzmyme4d3y2gjyxo2oeuugcda2dpttmlea
{
  ALTER TYPE default::Plan {
      CREATE LINK archivedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Archived)
      );
  };
};
