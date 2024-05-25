CREATE MIGRATION m1fbzdkerkfsknrqgsx2afdwkz7htavrv22rnxjuzqkchon2knv4rq
    ONTO m1lmwakrruklwk4nmy7v4iyui4rq2czla4cahrqagsqr4kabfd4ouq
{
  ALTER TYPE default::Plan EXTENDING base::SoftDeleteble LAST;
};
