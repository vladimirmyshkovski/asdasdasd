CREATE MIGRATION m12fayppl7xg5lpgve5cfjpgvnyy63lran3bl2aaocc4s3wzuqhpgq
    ONTO m1pptp4pg3nw5qbusxrceo3bacfosb3jlcw7vmcuashtqy2gshmspa
{
  ALTER TYPE default::Publication {
      CREATE LINK archivedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      );
      ALTER PROPERTY archivedOrdersCount {
          USING (std::count(.archivedOrders));
      };
      CREATE LINK canceledOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      );
      ALTER PROPERTY canceledOrdersCount {
          USING (std::count(.canceledOrders));
      };
      CREATE LINK completedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      );
      ALTER PROPERTY completedOrdersCount {
          USING (std::count(.completedOrders));
      };
      CREATE LINK createdOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      );
      ALTER PROPERTY createdOrdersCount {
          USING (std::count(.createdOrders));
      };
      CREATE LINK processedOrders := (SELECT
          .orders
      FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      );
      ALTER PROPERTY processedOrdersCount {
          USING (std::count(.processedOrders));
      };
  };
};
