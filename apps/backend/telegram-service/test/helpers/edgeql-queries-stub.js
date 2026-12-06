// Runtime stub for unit tests. Service tests mock the database provider,
// so none of these functions should actually be called.
module.exports = new Proxy(
  {},
  {
    get: () => () => {
      throw new Error('edgeql query called in a unit test');
    },
  },
);
