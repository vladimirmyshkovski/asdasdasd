import { withOrderKind } from './publication.service';

describe('withOrderKind', () => {
  it('turns the __type__ shape into the Emojis / Joins / Views kind', () => {
    const publication = {
      id: 'publication-1',
      orders: [
        {
          id: 'order-1',
          __type__: { name: 'default::PublicationEmojisOrder' },
        },
        { id: 'order-2', __type__: { name: 'default::PublicationJoinsOrder' } },
        { id: 'order-3', __type__: { name: 'default::PublicationViewsOrder' } },
      ],
    };

    expect(withOrderKind(publication).orders).toEqual([
      { id: 'order-1', kind: 'Emojis' },
      { id: 'order-2', kind: 'Joins' },
      { id: 'order-3', kind: 'Views' },
    ]);
  });
});
