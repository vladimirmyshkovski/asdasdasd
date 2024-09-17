CREATE MIGRATION m1dxzl2lxulgkukj374fskkxqpfv4mfugb5erpslrwewfklswcmrzq
    ONTO m1ct5jwz3p2fmjgwjd2vnqwrif5g4hua2as6y4rpoowvjdpabicenq
{
  ALTER TYPE default::PaymentInvoice {
      ALTER PROPERTY account {
          DROP CONSTRAINT std::exclusive;
      };
      ALTER PROPERTY address {
          DROP CONSTRAINT std::exclusive;
      };
      ALTER PROPERTY privateKey {
          DROP CONSTRAINT std::exclusive;
      };
  };
  ALTER TYPE default::PaymentOperation {
      CREATE REQUIRED PROPERTY contentId: std::uuid {
          SET default := (.account);
      };
      CREATE REQUIRED PROPERTY from: std::uuid {
          SET default := (.account);
      };
      CREATE REQUIRED PROPERTY to: std::uuid {
          SET default := (.account);
      };
  };
};
