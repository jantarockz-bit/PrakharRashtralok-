import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BARABANKI_SUBCATEGORIES,
  getCategoryLabelVariants,
  isBarabankiSubcategory,
  isPostPinned,
  postMatchesCategory,
  mergeAndSortBloggerPosts,
} from './categoryLabels.js';
import { extractBadgeFromLabels } from './textParser.js';

test('getCategoryLabelVariants includes both Hindi and English variants for barabanki', () => {
  const variants = getCategoryLabelVariants('barabanki');
  assert.ok(variants.includes('बाराबंकी'));
  assert.ok(variants.includes('barabanki'));
  assert.ok(variants.includes('Barabanki'));
  assert.ok(variants.includes('BARABANKI'));
});

test('getCategoryLabelVariants returns empty array for all and search', () => {
  assert.deepEqual(getCategoryLabelVariants('all'), []);
  assert.deepEqual(getCategoryLabelVariants('search'), []);
});

test('BARABANKI_SUBCATEGORIES contains all 5 requested subcategories plus सभी', () => {
  const names = BARABANKI_SUBCATEGORIES.map((s) => s.name);
  assert.deepEqual(names, ['सभी', 'अपराध', 'राजनीति', 'शिक्षा', 'स्वास्थ्य', 'विज्ञापन/शुभकामनाए']);
  assert.equal(isBarabankiSubcategory('barabanki-crime'), true);
  assert.equal(isBarabankiSubcategory('barabanki-ads'), true);
  assert.equal(isBarabankiSubcategory('barabanki'), false);
});

test('postMatchesCategory matches Barabanki subcategories accurately without leaking non-Barabanki posts', () => {
  const bbkCrime = { id: '1', labels: ['बाराबंकी', 'अपराध'] };
  const bbkPolitics = { id: '2', labels: ['Barabanki', 'राजनीति'] };
  const nationalPolitics = { id: '3', labels: ['देश', 'राजनीति'] };
  const bbkEducation = { id: '4', labels: ['बाराबंकी शिक्षा'] };
  const bbkHealth = { id: '5', labels: ['barabanki', 'Health'] };
  const bbkAds = { id: '6', labels: ['बाराबंकी', 'शुभकामनाएं'] };
  const bbkAdsSlash = { id: '7', labels: ['बाराबंकी', 'विज्ञापन/शुभकामनाए'] };

  assert.equal(postMatchesCategory(bbkCrime, 'barabanki-crime'), true);
  assert.equal(postMatchesCategory(bbkCrime, 'barabanki'), true);
  assert.equal(postMatchesCategory(bbkPolitics, 'barabanki-politics'), true);
  assert.equal(postMatchesCategory(nationalPolitics, 'barabanki-politics'), false);
  assert.equal(postMatchesCategory(bbkEducation, 'barabanki-education'), true);
  assert.equal(postMatchesCategory(bbkEducation, 'barabanki'), true);
  assert.equal(postMatchesCategory(bbkHealth, 'barabanki-health'), true);
  assert.equal(postMatchesCategory(bbkAds, 'barabanki-ads'), true);
  assert.equal(postMatchesCategory(bbkAdsSlash, 'barabanki-ads'), true);
});

test('isPostPinned detects PIN, Pin, pin, and पिन tags', () => {
  assert.equal(isPostPinned({ labels: ['PIN', 'बाराबंकी'] }), true);
  assert.equal(isPostPinned({ labels: ['Pin'] }), true);
  assert.equal(isPostPinned({ labels: ['pin'] }), true);
  assert.equal(isPostPinned({ labels: ['पिन', 'देश'] }), true);
  assert.equal(isPostPinned({ labels: ['बाराबंकी', 'Breaking'] }), false);
  assert.equal(isPostPinned({ labels: [] }), false);
});

test('extractBadgeFromLabels strips PIN/Pin/पिन from regularCategories and sets isPinned', () => {
  const res = extractBadgeFromLabels(['PIN', 'बाराबंकी', 'badge:LIVE']);
  assert.equal(res.isPinned, true);
  assert.equal(res.badgeText, 'LIVE');
  assert.deepEqual(res.regularCategories, ['बाराबंकी']);

  const hindiRes = extractBadgeFromLabels(['पिन', 'उत्तर प्रदेश']);
  assert.equal(hindiRes.isPinned, true);
  assert.deepEqual(hindiRes.regularCategories, ['उत्तर प्रदेश']);
});

test('postMatchesCategory matches pinned posts to their category and subcategory', () => {
  const post = { id: '1', labels: ['PIN', 'barabanki', 'शिक्षा'] };
  assert.equal(postMatchesCategory(post, 'all'), true);
  assert.equal(postMatchesCategory(post, 'barabanki'), true);
  assert.equal(postMatchesCategory(post, 'barabanki-education'), true);
  assert.equal(postMatchesCategory(post, 'crime'), false);
});

test('mergeAndSortBloggerPosts places older pinned posts above newer unpinned posts', () => {
  const regularPosts = [
    { id: 'new1', published: '2026-12-30T10:00:00Z', labels: ['बाराबंकी'] },
    { id: 'new2', published: '2026-12-29T10:00:00Z', labels: ['देश'] },
  ];
  const pinnedPosts = [
    { id: 'oldPin', published: '2026-12-20T10:00:00Z', labels: ['PIN', 'बाराबंकी'] },
    { id: 'newerPin', published: '2026-12-25T10:00:00Z', labels: ['पिन', 'देश'] },
  ];

  const merged = mergeAndSortBloggerPosts([regularPosts, pinnedPosts]);
  assert.deepEqual(
    merged.map((p) => p.id),
    ['newerPin', 'oldPin', 'new1', 'new2']
  );
});

test('mergeAndSortBloggerPosts removes pin priority once pin tag is removed', () => {
  const postsAfterUnpin = [
    { id: 'new1', published: '2026-12-30T10:00:00Z', labels: ['बाराबंकी'] },
    { id: 'oldUnpinned', published: '2026-12-20T10:00:00Z', labels: ['बाराबंकी'] },
  ];

  const merged = mergeAndSortBloggerPosts([postsAfterUnpin]);
  assert.deepEqual(
    merged.map((p) => p.id),
    ['new1', 'oldUnpinned']
  );
});

test('mergeAndSortBloggerPosts skips already loaded post IDs on loadMore', () => {
  const nextPagePosts = [
    { id: '4', published: '2026-12-29T14:00:00Z', labels: ['barabanki'] },
    { id: '5', published: '2026-12-27T09:00:00Z', labels: ['Barabanki'] },
  ];

  const merged = mergeAndSortBloggerPosts([nextPagePosts], new Set(['4', '2', '1']));
  assert.deepEqual(
    merged.map((p) => p.id),
    ['5']
  );
});
