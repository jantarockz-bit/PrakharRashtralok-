export const CATEGORY_LABEL_VARIANTS = {
  desh: ['देश'],
  barabanki: ['बाराबंकी', 'Barabanki', 'barabanki', 'BARABANKI'],
  up: ['उत्तर प्रदेश'],
  crime: ['क्राइम'],
  entertainment: ['मनोरंजन'],
  politics: ['राजनीति'],
  international: ['विदेश'],
  sports: ['खेल'],
};

export const PIN_LABEL_VARIANTS = ['PIN', 'Pin', 'pin', 'पिन'];

const CATEGORY_MATCH_SYNONYMS = {
  'top-news': ['top news', 'टॉप न्यूज़', 'टॉप न्यूज़'],
  barabanki: ['barabanki', 'बाराबंकी'],
  up: ['uttar pradesh', 'up', 'उत्तर प्रदेश', 'यूपी'],
  politics: ['politic', 'politics', 'राजनीति', 'पॉलिटिक्स'],
  desh: ['desh', 'देश', 'national', 'india', 'राष्ट्रीय'],
  national: ['desh', 'देश', 'national', 'india', 'राष्ट्रीय'],
  international: ['international', 'विदेश', 'अंतर्राष्ट्रीय'],
  crime: ['crime', 'क्राइम', 'अपराध'],
  sports: ['sports', 'खेल', 'sport'],
  entertainment: ['entertainment', 'मनोरंजन'],
};

export function getCategoryLabelVariants(category) {
  if (!category || category === 'all' || category === 'search') {
    return [];
  }
  return CATEGORY_LABEL_VARIANTS[category] || [category];
}

export function isPostPinned(post) {
  if (!post || !Array.isArray(post.labels)) return false;
  return post.labels.some((label) => {
    const trimmed = String(label).trim();
    return trimmed.toLowerCase() === 'pin' || trimmed === 'पिन';
  });
}

export function postMatchesCategory(post, category) {
  if (!category || category === 'all') return true;
  if (!post || !Array.isArray(post.labels)) return false;

  const synonyms = CATEGORY_MATCH_SYNONYMS[category] || [category.toLowerCase()];
  return post.labels.some((label) => {
    const norm = String(label).trim().toLowerCase();
    return synonyms.includes(norm);
  });
}

export function mergeAndSortBloggerPosts(postLists, existingIds = new Set()) {
  const seen = new Set(existingIds);
  const merged = [];

  for (const list of postLists) {
    if (!Array.isArray(list)) continue;
    for (const post of list) {
      if (!post || !post.id || seen.has(post.id)) continue;
      if (post.labels?.some((label) => label.toLowerCase() === 'epaper')) continue;
      seen.add(post.id);
      merged.push(post);
    }
  }

  merged.sort((a, b) => {
    const pinA = isPostPinned(a) ? 1 : 0;
    const pinB = isPostPinned(b) ? 1 : 0;
    if (pinA !== pinB) {
      return pinB - pinA;
    }
    const timeA = new Date(a.published || a.updated || 0).getTime();
    const timeB = new Date(b.published || b.updated || 0).getTime();
    return timeB - timeA;
  });

  return merged;
}
