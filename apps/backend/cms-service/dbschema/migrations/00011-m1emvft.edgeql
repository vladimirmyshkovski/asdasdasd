CREATE MIGRATION m1emvft53u4gxvy37xnkr6ti5kdljwbnzkgr2j2snezwtuarq457oq
    ONTO m1ahvktoqtex7fxqbi4p7rjxes2ukj42n7pglwvnbwy4f47l3o5zuq
{
  ALTER TYPE default::Content {
      CREATE ANNOTATION std::description := 'Canonical content entity. The raw JSON field holds the validated source data. MessageContent entries are read-only derived projections of Content.raw.';
      CREATE ANNOTATION std::title := 'Content';
  };
  ALTER TYPE default::MessageContent {
      CREATE ANNOTATION std::description := 'Read-only derived projection of Content.raw. Entries are created from the canonical Content.raw field and should not be written to directly.';
      CREATE ANNOTATION std::title := 'Message Content';
  };
  ALTER TYPE default::PublicationActionOrderExecution {
      CREATE ANNOTATION std::description := 'An individual execution record for a publication action order. Each execution tracks which actor (platform + ID) performed or will perform the action.';
      CREATE ANNOTATION std::title := 'Publication Action Order Execution';
  };
  DROP TYPE default::PublicationChannel;
  DROP TYPE default::PublicationChannelSetting;
  ALTER TYPE default::PublicationJob {
      CREATE ANNOTATION std::description := 'A scheduled or background job associated with a publication (e.g. publishing, archiving).';
      CREATE ANNOTATION std::title := 'Publication Job';
  };
};
