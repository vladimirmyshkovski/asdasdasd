CREATE MIGRATION m1bfrniowxn5nxlyys6luwinn6wm6izh3qdiixbhnxnfqqkgfva7pa
    ONTO m1k5quatbahhudo4wvr4lyvivym2m2gyww4urj2lezmtio7kk5xqaq
{
  ALTER SCALAR TYPE default::Platform {
      EXTENDING enum<Telegram, YouTube>;
      CREATE ANNOTATION std::description := 'The platform this content is associated with (e.g. Telegram, YouTube)';
      CREATE ANNOTATION std::title := 'Content Platform';
  };
};
