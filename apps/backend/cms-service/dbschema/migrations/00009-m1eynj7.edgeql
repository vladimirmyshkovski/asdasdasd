CREATE MIGRATION m1eynj7iclqaprcerolmk2vtqjiav4dzs2xzd52h2ivxd6b5w73uza
    ONTO m1qhjulonyk7rhxtnugqfauhng3cyaamlkdtzk4o3fayeibvqifw3a
{
  ALTER TYPE default::Publication {
      CREATE PROPERTY archivedOrdersCount := (std::count(.orders FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      ));
  };
  ALTER TYPE default::Publication {
      CREATE PROPERTY canceledOrdersCount := (std::count(.orders FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      ));
  };
  ALTER TYPE default::Publication {
      ALTER PROPERTY completedOrderssCount {
          RENAME TO completedOrdersCount;
      };
  };
  ALTER TYPE default::Publication {
      CREATE PROPERTY createdOrdersCount := (std::count(.orders FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      ));
      CREATE PROPERTY processedOrdersCount := (std::count(.orders FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      ));
  };
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY archivedExecutionsCount := (std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Archived)
      ));
      CREATE PROPERTY canceledExecutionsCount := (std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Canceled)
      ));
      ALTER PROPERTY completed {
          USING ((.count <= std::count(.executions)));
      };
      CREATE PROPERTY createdExecutionsCount := (std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Created)
      ));
      CREATE PROPERTY processedExecutionsCount := (std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Processed)
      ));
  };
};
