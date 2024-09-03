CREATE MIGRATION m126itagzhuwgazjg57mkoegbim25numoeo5zs43ry5u3wijjm4peq
    ONTO m1nt222i5g2czecmfj3jgorek4du2l6roxut22puhsd3cnau4eohya
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE LINK price: default::Amount {
          SET default := (std::assert_single((SELECT
              default::Amount 
          LIMIT
              1
          )));
      };
  };
};
