CREATE MIGRATION m137wx427v4x7l33ze6e6ld6m3qnrvt6llkd5qemg7b2xxkc6vixrq
    ONTO m1a2gkjgnnfvzvuclquncowxjasq6ppkhfe2rhwvv7jdghhhzvhfeq
{
  ALTER TYPE default::TelegramApp {
      ALTER PROPERTY apiId {
          SET TYPE std::str USING (<std::str>.apiId);
      };
  };
};
