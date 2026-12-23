import { assert } from 'chai';
import gplay from '../index.js';

const expectRejection = (promise, message) => promise.then(
  () => {
    throw new Error(`Expected rejection with ${message}`);
  },
  (error) => {
    assert.equal(error.message, message);
  }
);

describe('options immutability', () => {
  it('does not add defaults to app options when appId is missing', () => {
    const options = {};

    return expectRejection(gplay.app(options), 'appId missing')
      .then(() => assert.deepEqual(options, {}));
  });

  it('does not add defaults to permissions options when appId is missing', () => {
    const options = {};

    return expectRejection(gplay.permissions(options), 'appId missing')
      .then(() => assert.deepEqual(options, {}));
  });

  it('does not add defaults to data safety options when appId is missing', () => {
    const options = {};

    return expectRejection(gplay.datasafety(options), 'appId missing')
      .then(() => assert.deepEqual(options, {}));
  });

  it('does not add defaults to list options when validation fails', () => {
    const options = { collection: 'invalid-collection' };

    return expectRejection(
      gplay.list(options),
      'Invalid collection invalid-collection'
    ).then(() => assert.deepEqual(options, { collection: 'invalid-collection' }));
  });
});
