CREATE MIGRATION m1qhjulonyk7rhxtnugqfauhng3cyaamlkdtzk4o3fayeibvqifw3a
    ONTO m1ykkcs3o5bjfavgymw44lu7pngoyrooaqt2x2lvt7tu7q2azqwpsa
{
  ALTER TYPE default::Publication {
      CREATE PROPERTY completedOrderssCount := (std::count(.orders FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      ));
      CREATE PROPERTY totalOrdersCount := (std::count(.orders));
  };
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY completed := ((.count <= std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      )));
      ALTER PROPERTY status {
          CREATE REWRITE
              UPDATE 
              USING ((default::PublicationActionOrderStatus.Completed IF (__subject__.completed = true) ELSE default::PublicationActionOrderStatus.Processed));
      };
      CREATE PROPERTY completedExecutionsCount := (std::count(.executions FILTER
          (.status = default::PublicationActionOrderStatus.Completed)
      ));
      CREATE PROPERTY totalExecutionsCount := (std::count(.executions));
  };
};
