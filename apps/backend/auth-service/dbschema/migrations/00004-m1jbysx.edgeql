CREATE MIGRATION m1jbysxajuf43zwevagouhkyez7spxnnxkd442j6hrmdyrgiqrkhlq
    ONTO m1hvgvioxwm2tw7tql6ex6y5kviro3miit3ly2kaapumt32n4mpnlq
{
  CREATE GLOBAL auth::current_account := (std::assert_single((SELECT
      auth::Account {
          id,
          email
      }
  FILTER
      (.identity = GLOBAL ext::auth::ClientTokenIdentity)
  )));
};
