CREATE MIGRATION m1jwrb5ewy534h4rts7jjhogf3qqy6arbkpys5ww56ru54kuccwiiq
    ONTO m1qlxchy3lyy6ilcnwxqqtyf6nra53ainc74eslwy2f336kdkw5lwa
{
  ALTER TYPE default::PublicationActionOrder {
      CREATE PROPERTY processedExecutionsAmount := ((.processedExecutionsCount * .price.value));
  };
};
