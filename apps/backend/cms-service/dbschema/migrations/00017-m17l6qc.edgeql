CREATE MIGRATION m17l6qcd5ynvqfestuhmqajwuuh3vmfwctfaxxxtigxl3p2p7qygqa
    ONTO m1d3uqvoj7euvrf2kov2ezrj2cu6ueu5gybdhv56lvyhl5c6oghx4a
{
  ALTER TYPE default::Plan {
      CREATE LINK planedPublications := (SELECT
          .publications
      FILTER
          (.status = default::PublicationStatus.Planed)
      );
  };
  ALTER TYPE default::Plan {
      DROP PROPERTY plannedPublicationsCount;
  };
  ALTER TYPE default::Plan {
      ALTER PROPERTY plannedPublications {
          RENAME TO planedPublicationsCount;
      };
  };
  ALTER TYPE default::Plan {
      ALTER PROPERTY planedPublicationsCount {
          USING (std::count(.planedPublications));
      };
  };
};
