CREATE MIGRATION m1vpszj4yuo7pbctzmqzt2u6jjmwkzssu6krh73jcu6hwmw7f5zm7a
    ONTO m1fbzdkerkfsknrqgsx2afdwkz7htavrv22rnxjuzqkchon2knv4rq
{
  ALTER TYPE default::Publication EXTENDING base::SoftDeleteble LAST;
};
