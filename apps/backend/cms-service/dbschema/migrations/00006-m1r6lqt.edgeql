CREATE MIGRATION m1r6lqt5eyzwh5eitfum6guknufed6vyphlwnkzsgcso565hcz62eq
    ONTO m1litestiwkneo3cbrnzc4i5lgzqppwvvk6evl5gllvfhsiwrljsbq
{
  CREATE ABSTRACT TYPE base::Deleteble {
      CREATE PROPERTY deletedAt: std::datetime;
  };
};
