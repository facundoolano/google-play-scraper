import { assert } from 'chai';
import helper from '../lib/utils/mappingHelpers.js';

describe('Mapping helpers', () => {
  describe('summaryText', () => {
    it('should decode HTML entities', () => {
      assert.equal(helper.summaryText('Connect to all of AT&amp;T.'), 'Connect to all of AT&T.');
      assert.equal(helper.summaryText('Play The World&#39;s Game'), "Play The World's Game");
    });

    it('should keep a missing summary as it is', () => {
      assert.isUndefined(helper.summaryText(undefined));
      assert.isNull(helper.summaryText(null));
    });
  });
});
