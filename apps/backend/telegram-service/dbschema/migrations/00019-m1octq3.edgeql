CREATE MIGRATION m1octq3rpnrlym6xid6gmveahi6da7fpepjaluawpi3dn3sb6uzfaa
    ONTO m1wzqkrg3fdx6uahwyliyx7j7n6ogtmyvtxalqkwlvfcnebnnc3gkq
{
  ALTER TYPE base::SoftDeleteble {
      ALTER ACCESS POLICY hide_deleted DENY SELECT;
  };
};
