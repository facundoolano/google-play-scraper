import { assert } from 'chai';
import scriptData from '../lib/utils/scriptData.js';

describe('Script data', () => {
  // UTF-16LE text as Google Play serves it once it was misread as UTF-8:
  // a broken byte order mark, then a null after each character
  const asMisreadUtf16 = (text) => `\ufffd\ufffd${[...text].join('\0')}\0`;

  const parsePage = (data) => scriptData.parse(
    `<script>AF_initDataCallback({key: 'ds:5', hash: '1', data:${JSON.stringify(data)}, sideChannel: {}});</script>`
  )['ds:5'];

  it('should recover text that was published as UTF-16', () => {
    const text = 'Various bug fixes and enhancements';

    assert.deepEqual(parsePage([1, [asMisreadUtf16(text), null]]), [1, [text, null]]);
  });

  it('should remove stray null characters', () => {
    assert.deepEqual(parsePage(['bug\0 fixes']), ['bug fixes']);
  });

  it('should not alter any other text', () => {
    const data = ['Olá, мир 你好 🎉<br>\n\ttabs', '\ufffd\ufffd kept', '', 0, false, null];

    assert.deepEqual(parsePage(data), data);
  });
});
