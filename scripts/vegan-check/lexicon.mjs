// Word lists used by the vegan screening tool.
// This is a SCREEN, not a certificate. It can only say "no animal material was
// found and the brand claims vegan" or "here is a red flag". The owner decides.

// Words that, when they describe a plant/synthetic alternative, are fine
// ("vegan leather", "faux fur", "cactus suede").
export const SYNTHETIC_BEFORE =
  /(?:^|[^a-z])(vegan|faux|fake|synthetic|artificial|imitation|plant|plant[- ]based|bio[- ]?based|cactus|apple|pineapple|pi[nñ]atex|desserto|mirum|cork|mushroom|grape|corn|coconut|banana|mango|kombucha|microfib(?:er|re)|micro|pu|pvc|eco|animal[- ]free|recycled|vegetable|lotus|bamboo|soy|orange|hemp|jute|art)[\s\-/]*$/i;

// "an alternative to leather", "instead of real leather", "substitute for wool"
export const ALTERNATIVE_BEFORE =
  /(?:alternatives?|substitutes?|replacements?|instead|rather than|swap(?:ped)?|free)\s*(?:to|for|of|from)?\s*(?:100%\s*)?(?:real\s+|genuine\s+|animal\s+|traditional\s+|conventional\s+|regular\s+|normal\s+)?$/i;

export const SYNTHETIC_AFTER = /^[\s-]*(alternative|substitute|look|like|effect|inspired|free|embossed|emboss|print|printed|texture|textured|pattern|patterned|finish|grain)\b/i;

// "no leather", "without wool", "free from silk", "leather-free"
export const NEGATION_BEFORE =
  /(?:^|[^a-z])(no|non|not|never|zero|without|free\s+(?:from|of)|made\s+without|contains?\s+no|does(?:\s+not|n['’]t)\s+(?:contain|use)|100%\s*free\s+(?:from|of))(?:[^.;:\n]{0,40})$/i;
export const NEGATION_AFTER = /^(?:[\s-]*(?:free|less)\b|\s*\?\s*(?:no|nope|not)\b)/i;

// Strong animal-derived terms. `qualifiable` = a vegan/synthetic word right
// before it ("vegan leather", "faux fur") makes it acceptable.
export const HARD_TERMS = [
  { term: 'genuine/real leather', re: /\b(?:genuine|real|pure|full[- ]grain|top[- ]grain|natural)\s+leather\b/gi, qualifiable: true },
  { term: 'animal hide/skin', re: /\b(?:cow|buffalo|goat|sheep|lamb|calf|pig)\s?(?:hide|skin)\b|\bcowhide\b|\bpigskin\b|\bsheepskin\b|\blambskin\b|\bgoatskin\b|\bcalfskin\b|\bsnake\s?skin\b|\bcrocodile\b|\bstingray\b/gi, qualifiable: true },
  { term: 'suede', re: /\bsuede\b|\bnubuck\b/gi, qualifiable: true, soft: true },
  { term: 'wool', re: /\bwool(?:l?en)?\b|\blambswool\b|\bmerino\b|\bcashmere\b|\bmohair\b|\bangora\b|\balpaca\b/gi, qualifiable: true },
  { term: 'silk', re: /\b(?:mulberry|tussar|tasar|eri|muga|ahimsa|peace|pure|natural)\s+silk\b|\bsilk\b/gi, qualifiable: true },
  { term: 'fur', re: /\bfur\b/gi, qualifiable: true },
  { term: 'feather', re: /\bfeathers?\b(?![\s-]*(?:light|weight))/gi, qualifiable: true },
  { term: 'down (goose/duck)', re: /\b(?:goose|duck|eider|swan)\s+down\b|\bdown[- ](?:filled|feather|jacket|fill)\b/gi, qualifiable: false },
  { term: 'pearl / mother-of-pearl', re: /\b(?:real|natural|freshwater|cultured|mother[- ]of)[- ]pearls?\b/gi, qualifiable: false },
  { term: 'bone / horn / ivory', re: /\b(?:horn|elephant ivory|real ivory|antler|bone china|bone handle|bone inlay|camel bone)\b/gi, qualifiable: false },
  { term: 'beeswax', re: /\bbees?\s?wax\b|\bcera (?:alba|flava)\b/gi, qualifiable: false },
  { term: 'royal jelly / propolis', re: /\broyal jelly\b|\bpropolis\b/gi, qualifiable: false },
  { term: 'lanolin', re: /\blanolin\b|\badeps lanae\b/gi, qualifiable: false },
  { term: 'carmine / cochineal', re: /\bcarmine\b|\bcochineal\b|\bci ?75470\b|\bnatural red 4\b/gi, qualifiable: false },
  { term: 'collagen / elastin', re: /\bcollagen\b|\belastin\b/gi, qualifiable: true },
  { term: 'gelatin', re: /\bgelatin(?:e)?\b/gi, qualifiable: false },
  { term: 'tallow / lard / animal fat', re: /\btallow(?:ate)?\b|\blard\b|\banimal fat\b/gi, qualifiable: false },
  { term: 'dairy (milk protein, ghee)', re: /\bcasein\b|\bwhey\b|\blactose\b|\bghee\b|\b(?:cow|goat|camel|buffalo|donkey)['’]?s?\s+milk\b/gi, qualifiable: false },
  { term: 'shellac', re: /\bshellac\b/gi, qualifiable: false },
  { term: 'animal glue', re: /\b(?:animal|hide|bone) glue\b/gi, qualifiable: false },
  { term: 'hydrolyzed animal protein', re: /\bhydrolyz(?:ed|ate)\s+(?:silk|collagen|keratin|elastin)\b/gi, qualifiable: false },
  { term: 'guanine / fish scale', re: /\bguanine\b|\bci ?75170\b|\bfish scale\b|\bpearl essence\b/gi, qualifiable: false },
  { term: 'other animal source', re: /\bplacenta\b|\bsnail (?:mucin|secretion|slime|filtrate)\b|\bbird['’]?s nest\b|\bcivet\b|\bcastoreum\b|\bambergris\b/gi, qualifiable: false },
];

// Not clearly animal, but needs a human to check the source.
export const AMBIGUOUS_TERMS = [
  { term: 'honey', re: /\bhoney\b/gi, note: 'could be a colour name or an ingredient' },
  { term: 'milk', re: /\bmilk\b/gi, plantBefore: /(?:^|[^a-z])(coconut|almond|oat|soy|soya|rice|cashew|plant|nut|vegan|hemp)[\s-]*$/i, note: 'check it is plant milk' },
  { term: 'stearic acid', re: /\bstearic acid\b/gi, note: 'can be plant or animal derived' },
  { term: 'glycerin', re: /\bglycerin(?:e)?\b/gi, plantBefore: /(?:^|[^a-z])(vegetable|plant|vegan|kosher vegetable|organic vegetable|palm)[\s-]*$/i, note: 'usually plant, can be animal' },
  { term: 'keratin', re: /\bkeratin\b/gi, plantBefore: /(?:^|[^a-z])(plant|vegan|vegetable)[\s-]*$/i, note: 'usually animal derived' },
  { term: 'squalene', re: /\bsqualene\b/gi, note: 'can come from shark liver or olives' },
  { term: 'vitamin D3', re: /\bvitamin d3\b|\bcholecalciferol\b/gi, note: 'often from lanolin' },
  { term: 'musk', re: /\bmusk\b/gi, note: 'natural musk is animal derived' },
  { term: 'pashmina', re: /\bpashmina\b/gi, note: 'can be real cashmere or viscose' },
];

export const CERTIFIERS = [
  { name: 'PETA-Approved Vegan', re: /\bpeta[- ](?:approved|certified)\b|\bpeta india\b|\bpeta[- ]approved vegan\b/i },
  { name: 'Vegan Society', re: /\bvegan society\b/i },
  { name: 'Certified vegan (other)', re: /\bcertified vegan\b|\bvegan certified\b|\bvegan action\b|\beuro ?leaf\b|\bvegan\.org\b|\bfssai vegan\b/i },
  { name: 'Leaping Bunny (cruelty-free only, not vegan)', re: /\bleaping bunny\b/i, crueltyFreeOnly: true },
];

export const MATERIAL_WORDS =
  /\b(?:pu|pvc|tpu|polyurethane|polyester|nylon|cotton|canvas|jute|hemp|cork|cactus|apple|pineapple|pi[nñ]atex|desserto|mirum|mushroom|microfib(?:er|re)|rubber|eva|tpr|coconut|banana|linen|viscose|rayon|bamboo|recycled|upper|lining|sole|material|fabric|ingredients?|composition|made (?:of|from|with)|crafted (?:of|from|with))\b/i;

export const PARTIAL_RANGE =
  /\b(?:some|select(?:ed)?|few|part of|limited|only (?:some|selected))\b[^.]{0,40}\bvegan\b|\bvegan\b[^.]{0,40}\b(?:only|selected|some)\b|\bnot all (?:of )?(?:our )?(?:products|styles|items)\b/i;
