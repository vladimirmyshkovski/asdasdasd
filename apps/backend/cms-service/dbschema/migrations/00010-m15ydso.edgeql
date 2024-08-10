CREATE MIGRATION m15ydsoczyoa2wjwt4bylemvxixnasqwd5uccx3qhnnxyajvz2pukq
    ONTO m1eynj7iclqaprcerolmk2vtqjiav4dzs2xzd52h2ivxd6b5w73uza
{
  ALTER TYPE default::Plan {
      CREATE PROPERTY archivedPublicationsCount := (std::count(.publications FILTER
          (.status = default::PublicationStatus.Archived)
      ));
      CREATE PROPERTY createdPublicationsCount := (std::count(.publications FILTER
          (.status = default::PublicationStatus.Created)
      ));
      CREATE PROPERTY plannedPublicationsCount := (std::count(.publications FILTER
          (.status = default::PublicationStatus.Planed)
      ));
      CREATE PROPERTY publishedPublicationsCount := (std::count(.publications FILTER
          (.status = default::PublicationStatus.Published)
      ));
      CREATE PROPERTY totalPublicationsCount := (std::count(.publications));
  };
  ALTER TYPE default::PublicationActionOrder {
      ALTER PROPERTY status {
          DROP REWRITE
              UPDATE ;
          };
      };
};
