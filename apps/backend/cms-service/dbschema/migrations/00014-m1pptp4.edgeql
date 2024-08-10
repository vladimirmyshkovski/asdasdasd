CREATE MIGRATION m1pptp4pg3nw5qbusxrceo3bacfosb3jlcw7vmcuashtqy2gshmspa
    ONTO m1d7bu5zd2iwjqdng542qnkxcvwaddzg42wvzkj25smdjru6a6yiva
{
  ALTER TYPE default::Plan {
      CREATE LINK createdPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Created)
      );
      ALTER PROPERTY createdPublicationsCount {
          USING (std::count(.createdPublications));
      };
      CREATE LINK publishedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Published)
      );
      ALTER PROPERTY publishedPublicationsCount {
          USING (std::count(.publishedPublications));
      };
      ALTER PROPERTY archivedPublicationsCount {
          USING (std::count(.archivedPublications));
      };
      CREATE PROPERTY plannedPublications := (std::count(.publications FILTER
          (.status = default::PublicationStatus.Planed)
      ));
      ALTER PROPERTY plannedPublicationsCount {
          USING (std::count(.plannedPublications));
      };
  };
};
