CREATE MIGRATION m1hl5a7tqpzs3lbkxbxvtanua4lxgr3jppcsvpyde6g7hbbtnvvhbq
    ONTO m1gzymp7355el4dkchudqprlyzh7q44oun6tmkyda7yoqglihskdpq
{
  ALTER TYPE default::Content {
      ALTER ANNOTATION std::description := 'Versioned content entity. Every version owns an ordered album of MessageContent entries linked through the messages link.';
      CREATE MULTI LINK messages: default::MessageContent {
          ON TARGET DELETE ALLOW;
          CREATE PROPERTY position: std::int64 {
              CREATE ANNOTATION std::description := 'Order of the message inside the album of this content version';
              CREATE ANNOTATION std::title := 'Position';
          };
      };
  };
  FOR c IN { SELECT default::Content } UNION (
    WITH ids := (
           WITH ms := (SELECT default::MessageContent FILTER .content.id = c.id)
           SELECT array_agg(ms.id ORDER BY (ms.createdAt, ms.id))
         ),
       n := std::count(array_unpack(ids))
    FOR i IN { SELECT std::range_unpack(std::range(0, n)) } UNION (
      UPDATE c SET {
        messages += (
          SELECT default::MessageContent { @position := <int64>i }
          FILTER .id = ids[i]
        )
      }
    )
  );
  ALTER TYPE default::MessageContent {
      ALTER ANNOTATION std::description := 'Immutable generation of a single message. Rows are shared between content versions, so an unchanged message keeps the same id in every version that contains it.';
      DROP LINK content;
  };
};
