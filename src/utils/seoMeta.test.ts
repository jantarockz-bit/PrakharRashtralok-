import test from 'node:test';
import assert from 'node:assert/strict';
import {
  extractArticleMeta,
  buildHomepageMeta,
  injectArticleMetaTags,
  upgradeSocialImageUrl,
} from './seoMeta.js';

test('upgradeSocialImageUrl upgrades Blogger thumbnails to s1200 HTTPS', () => {
  const input = 'http://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s320/photo.jpg';
  assert.equal(
    upgradeSocialImageUrl(input, 'https://prakhar.example'),
    'https://blogger.googleusercontent.com/img/b/R29vZ2xl/abc/s1200/photo.jpg'
  );
});

test('extractArticleMeta extracts clean title, excerpt, and s1200 image for article links', () => {
  const post = {
    id: '987654321',
    title: '<red>बड़ी खबर:</red> बाराबंकी में नया विकास कार्य शुरू',
    content: '<p><label>LIVE</label> बाराबंकी जिले में आज सड़क और शिक्षा परियोजनाओं का लोकार्पण किया गया।</p><img src="https://blogger.googleusercontent.com/img/b/xyz/w400-h300/news.jpg" />',
    images: [{ url: 'https://blogger.googleusercontent.com/img/b/xyz/s320/news.jpg' }],
  };

  const meta = extractArticleMeta(post, 'https://prakhar-rashtralok.in');
  assert.equal(meta.title, 'बड़ी खबर: बाराबंकी में नया विकास कार्य शुरू');
  assert.equal(meta.type, 'article');
  assert.equal(meta.url, 'https://prakhar-rashtralok.in/?postId=987654321');
  assert.equal(meta.image, 'https://blogger.googleusercontent.com/img/b/xyz/s1200/news.jpg');
  assert.ok(meta.description.includes('बाराबंकी जिले में आज सड़क'));
  assert.ok(!meta.description.includes('LIVE'));
});

test('extractArticleMeta falls back to YouTube maxresdefault and then absolute logo', () => {
  const ytPost = {
    id: 'yt-1',
    title: 'वीडियो रिपोर्ट',
    content: '<p>देखें पूरा वीडियो https://youtu.be/Fihrm3AP-xc</p>',
  };
  const ytMeta = extractArticleMeta(ytPost, 'https://prakhar-rashtralok.in');
  assert.equal(ytMeta.image, 'https://i.ytimg.com/vi/Fihrm3AP-xc/maxresdefault.jpg');

  const noMediaPost = { id: 'txt-1', title: 'सूचना', content: '<p>सामान्य सूचना</p>' };
  const fallbackMeta = extractArticleMeta(noMediaPost, 'https://prakhar-rashtralok.in');
  assert.equal(
    fallbackMeta.image,
    'https://prakhar-rashtralok.in/assets/aistudio/1798543043046_0d120cca.jpg'
  );
});

test('injectArticleMetaTags injects OpenGraph large image and twitter summary_large_image tags', () => {
  const baseHtml = `<!doctype html><html><head><title>Old</title><meta name="description" content="Old"><meta property="og:title" content="Old"><meta name="twitter:card" content="summary"></head><body></body></html>`;
  const meta = extractArticleMeta(
    {
      id: '555',
      title: 'शीर्षक "विशेष"',
      content: '<p>मुख्य समाचार विवरण</p><img src="https://blogger.googleusercontent.com/img/b/xyz/s400/pic.jpg" />',
    },
    'https://example.com'
  );

  const result = injectArticleMetaTags(baseHtml, meta);
  assert.ok(result.includes('<title>शीर्षक &quot;विशेष&quot;</title>'));
  assert.ok(result.includes('property="og:type" content="article"'));
  assert.ok(result.includes('property="og:image" content="https://blogger.googleusercontent.com/img/b/xyz/s1200/pic.jpg"'));
  assert.ok(result.includes('property="og:image:width" content="1200"'));
  assert.ok(result.includes('property="og:image:height" content="630"'));
  assert.ok(result.includes('name="twitter:card" content="summary_large_image"'));
  assert.ok(!result.includes('content="Old"'));

  const homeMeta = buildHomepageMeta('https://example.com');
  assert.equal(homeMeta.type, 'website');
});
