CREATE MIGRATION m1vfw4trdcbx76dr5bsqkyjwih75rcqmxecgrlc7bh5qnzk6k4fryq
    ONTO m126itagzhuwgazjg57mkoegbim25numoeo5zs43ry5u3wijjm4peq
{
  ALTER TYPE default::PublicationActionOrder {
      ALTER LINK price {
          RESET default;
      };
  };
};
