export const BARABANKI_SUBCATEGORIES = [
  { id: 'all', name: 'सभी', icon: 'fa-solid fa-layer-group', subSynonyms: [], compoundLabels: [], queryLabels: [] },
  {
    id: 'barabanki-crime',
    name: 'अपराध',
    icon: 'fa-solid fa-shield-halved',
    subSynonyms: ['अपराध', 'क्राइम', 'crime', 'apradh'],
    compoundLabels: ['बाराबंकी अपराध', 'बाराबंकी क्राइम', 'barabanki crime', 'barabanki apradh'],
    queryLabels: ['बाराबंकी,अपराध', 'बाराबंकी,क्राइम', 'Barabanki,Crime', 'बाराबंकी अपराध'],
  },
  {
    id: 'barabanki-politics',
    name: 'राजनीति',
    icon: 'fa-solid fa-landmark',
    subSynonyms: ['राजनीति', 'पॉलिटिक्स', 'politics', 'politic', 'rajniti'],
    compoundLabels: ['बाराबंकी राजनीति', 'barabanki politics', 'barabanki rajniti'],
    queryLabels: ['बाराबंकी,राजनीति', 'Barabanki,Politics', 'बाराबंकी राजनीति'],
  },
  {
    id: 'barabanki-education',
    name: 'शिक्षा',
    icon: 'fa-solid fa-graduation-cap',
    subSynonyms: ['शिक्षा', 'education', 'shiksha'],
    compoundLabels: ['बाराबंकी शिक्षा', 'barabanki education', 'barabanki shiksha'],
    queryLabels: ['बाराबंकी,शिक्षा', 'Barabanki,Education', 'बाराबंकी शिक्षा'],
  },
  {
    id: 'barabanki-health',
    name: 'स्वास्थ्य',
    icon: 'fa-solid fa-heart-pulse',
    subSynonyms: ['स्वास्थ्य', 'health', 'swasthya'],
    compoundLabels: ['बाराबंकी स्वास्थ्य', 'barabanki health', 'barabanki swasthya'],
    queryLabels: ['बाराबंकी,स्वास्थ्य', 'Barabanki,Health', 'बाराबंकी स्वास्थ्य'],
  },
  {
    id: 'barabanki-ads',
    name: 'विज्ञापन/शुभकामनाए',
    icon: 'fa-solid fa-bullhorn',
    subSynonyms: [
      'विज्ञापन',
      'शुभकामनाएं',
      'शुभकामनाए',
      'विज्ञापन/शुभकामनाए',
      'विज्ञापन/शुभकामनाएं',
      'विज्ञापन शुभकामनाएं',
      'विज्ञापन शुभकामनाए',
      'advertisement',
      'advertisements',
      'ad',
      'ads',
      'wishes',
      'greetings',
      'shubhkamnaye',
      'vigyapan',
    ],
    compoundLabels: [
      'बाराबंकी विज्ञापन',
      'बाराबंकी शुभकामनाएं',
      'बाराबंकी शुभकामनाए',
      'बाराबंकी विज्ञापन/शुभकामनाए',
      'barabanki advertisement',
      'barabanki wishes',
      'barabanki ads',
      'barabanki ad',
    ],
    queryLabels: [
      'बाराबंकी,विज्ञापन',
      'बाराबंकी,शुभकामनाएं',
      'बाराबंकी,शुभकामनाए',
      'बाराबंकी,विज्ञापन/शुभकामनाए',
      'बाराबंकी विज्ञापन',
    ],
  },
];

const BARABANKI_COMPOUND_ALL = BARABANKI_SUBCATEGORIES.flatMap((s) => s.compoundLabels || []);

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
  barabanki: ['barabanki', 'बाराबंकी', ...BARABANKI_COMPOUND_ALL],
  up: ['uttar pradesh', 'up', 'उत्तर प्रदेश', 'यूपी'],
  politics: ['politic', 'politics', 'राजनीति', 'पॉलिटिक्स'],
  desh: ['desh', 'देश', 'national', 'india', 'राष्ट्रीय'],
  national: ['desh', 'देश', 'national', 'india', 'राष्ट्रीय'],
  international: ['international', 'विदेश', 'अंतर्राष्ट्रीय'],
  crime: ['crime', 'क्राइम', 'अपराध'],
  sports: ['sports', 'खेल', 'sport'],
  entertainment: ['entertainment', 'मनोरंजन'],
};

export function isBarabankiSubcategory(category) {
  return Boolean(category && category.startsWith('barabanki-') && BARABANKI_SUBCATEGORIES.some((s) => s.id === category));
}

export function getBarabankiSubcategoryConfig(category) {
  return BARABANKI_SUBCATEGORIES.find((s) => s.id === category) || null;
}

export function getCategoryLabelVariants(category) {
  if (!category || category === 'all' || category === 'search') {
    return [];
  }
  if (isBarabankiSubcategory(category)) {
    const sub = getBarabankiSubcategoryConfig(category);
    return Array.from(new Set([...(sub?.queryLabels || []), ...CATEGORY_LABEL_VARIANTS.barabanki]));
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

  const normalizedLabels = post.labels.map((label) => String(label).trim().toLowerCase());

  if (isBarabankiSubcategory(category)) {
    const sub = getBarabankiSubcategoryConfig(category);
    if (!sub) return false;
    const hasCompound = normalizedLabels.some((l) => sub.compoundLabels.includes(l));
    if (hasCompound) return true;
    const hasBarabanki = normalizedLabels.some((l) => CATEGORY_MATCH_SYNONYMS.barabanki.includes(l));
    const hasSubLabel = normalizedLabels.some((l) => sub.subSynonyms.includes(l));
    return hasBarabanki && hasSubLabel;
  }

  const synonyms = CATEGORY_MATCH_SYNONYMS[category] || [category.toLowerCase()];
  return normalizedLabels.some((norm) => synonyms.includes(norm));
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
