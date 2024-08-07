CREATE MIGRATION m1ueyh2i6ywaowfejdejdfmxhpvuulxl6ihvr23gfb4ba2zylbqnya
    ONTO m1wt7jhltp74ftbwjirn6la3ipqcrkqkskgwrf575alwafg3f6ye4a
{
  ALTER TYPE base::Currency {
      ALTER PROPERTY name {
          CREATE CONSTRAINT std::exclusive;
      };
      ALTER PROPERTY symbol {
          CREATE CONSTRAINT std::exclusive;
      };
  };
};
