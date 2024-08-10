CREATE MIGRATION m1d3uqvoj7euvrf2kov2ezrj2cu6ueu5gybdhv56lvyhl5c6oghx4a
    ONTO m12fayppl7xg5lpgve5cfjpgvnyy63lran3bl2aaocc4s3wzuqhpgq
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE LINK archivedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      );
      ALTER PROPERTY archivedExecutionsCount {
          USING (std::count(.archivedExecutions));
      };
      CREATE LINK canceledExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      );
      ALTER PROPERTY canceledExecutionsCount {
          USING (std::count(.canceledExecutions));
      };
      CREATE LINK completedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      );
      ALTER PROPERTY completedExecutionsCount {
          USING (std::count(.completedExecutions));
      };
      CREATE LINK createdExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      );
      ALTER PROPERTY createdExecutionsCount {
          USING (std::count(.createdExecutions));
      };
      CREATE LINK processedExecutions := (SELECT
          .executions
      FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      );
      ALTER PROPERTY processedExecutionsCount {
          USING (std::count(.processedExecutions));
      };
  };
};
