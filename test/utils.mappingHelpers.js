import { assert } from 'chai';
import helper from '../lib/utils/mappingHelpers.js';

describe('mappingHelpers.developerId', () => {
  it('extracts the id from a developer URL', () => {
    assert.equal(helper.developerId('/store/apps/dev?id=6715068722362591614'), '6715068722362591614');
  });

  it('does not include following query parameters in the id', () => {
    assert.equal(
      helper.developerId('https://play.google.com/store/apps/developer?id=DxCo+Games&hl=en&gl=US'),
      'DxCo+Games'
    );
    assert.equal(helper.developerId('/store/apps/dev?hl=en&id=123#reviews'), '123');
  });

  it('returns an empty string when there is no id parameter', () => {
    assert.equal(helper.developerId('/store/apps/dev?hl=en'), '');
    assert.equal(helper.developerId(undefined), '');
  });
});
