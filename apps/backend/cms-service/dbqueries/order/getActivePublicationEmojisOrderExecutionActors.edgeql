select distinct (
  for e in (
    select PublicationActionOrderExecution
    filter .order IS PublicationEmojisOrder
      and (not exists .order.expireAt or .order.expireAt > datetime_current())
  )
  union (e.actor.actorId, e.order.publication.organizationId)
);
