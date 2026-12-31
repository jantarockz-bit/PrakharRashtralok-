import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidPostId,
  normalizeBloggerFeedEntry,
  normalizeBloggerFeedResponse,
  parseYouTubeAtomXml,
} from './feedProxy.js';
import { escapeHtml, sanitizeSafeUrl } from './sanitize.js';

test('isValidPostId accepts numeric/alphanumeric post IDs and rejects traversal/injection', () => {
  assert.equal(isValidPostId('2740649171418686559'), true);
  assert.equal(isValidPostId('../../etc/passwd'), false);
  assert.equal(isValidPostId('123?key=evil'), false);
  assert.equal(isValidPostId(''), false);
});

test('normalizeBloggerFeedResponse converts Blogger Atom JSON into v3-compatible items + pagination', () => {
  const sampleFeed = {
    feed: {
      openSearch$totalResults: { $t: '25' },
      entry: [
        {
          id: { $t: 'tag:blogger.com,1999:blog-2498698681109074950.post-99887766' },
          published: { $t: '2026-12-30T10:00:00Z' },
          updated: { $t: '2026-12-30T10:05:00Z' },
          category: [{ term: 'बाराबंकी' }, { term: 'अपराध' }],
          title: { $t: 'बाराबंकी न्यूज़ टेस्ट' },
          content: { $t: '<p><img src="https://example.com/photo.jpg" /></p>' },
        },
      ],
    },
  };

  const result = normalizeBloggerFeedResponse(sampleFeed, 1, 15);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].id, '99887766');
  assert.deepEqual(result.items[0].labels, ['बाराबंकी', 'अपराध']);
  assert.equal(result.items[0].images[0].url, 'https://example.com/photo.jpg');
  assert.equal(result.nextPageToken, '2');
});

test('normalizeBloggerFeedEntry skips entries missing IDs cleanly', () => {
  assert.equal(normalizeBloggerFeedEntry(null), null);
});

test('parseYouTubeAtomXml extracts videoId, decoded title, and thumbnail URL', () => {
  const xml = `
    <feed>
      <entry>
        <yt:videoId>LmP7N32DMoM</yt:videoId>
        <title>Barabanki &amp; UP News &quot;Live&quot;</title>
        <media:group>
          <media:thumbnail url="https://i1.ytimg.com/vi/LmP7N32DMoM/hqdefault.jpg" />
        </media:group>
      </entry>
    </feed>
  `;
  const parsed = parseYouTubeAtomXml(xml, 10);
  assert.equal(parsed.items.length, 1);
  assert.equal(parsed.items[0].snippet.resourceId.videoId, 'LmP7N32DMoM');
  assert.equal(parsed.items[0].snippet.title, 'Barabanki & UP News "Live"');
  assert.equal(
    parsed.items[0].snippet.thumbnails.high.url,
    'https://i1.ytimg.com/vi/LmP7N32DMoM/hqdefault.jpg'
  );
});

test('escapeHtml and sanitizeSafeUrl neutralize XSS payloads and javascript: URLs', () => {
  assert.equal(
    escapeHtml('<img src=x onerror=alert(1)>'),
    '&lt;img src=x onerror=alert(1)&gt;'
  );
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('https://prakharrashtralok.in/news'), 'https://prakharrashtralok.in/news');
});
