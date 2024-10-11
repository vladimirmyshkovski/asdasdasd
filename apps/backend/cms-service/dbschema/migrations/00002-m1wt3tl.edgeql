CREATE MIGRATION m1wt3tlpqdhymhny6yiqpbnfcdidgs5zkzk5h5ml2pac3yk4nuojta
    ONTO m1rw2kl3bx2kp2eihe3mq3nvuknjfbn3maxiz6br4f2tjlffbcu27q
{
  ALTER TYPE default::PublicationActionOrderExecution {
      ALTER LINK order {
          SET default := (SELECT
              default::PublicationActionOrder
          FILTER
              (.id = std::to_uuid(std::to_bytes('a5322cd5-b1e8-4dc6-97fc-7b9c3b99047f')))
          );
          SET REQUIRED USING (<default::PublicationActionOrder>{});
      };
  };
};
