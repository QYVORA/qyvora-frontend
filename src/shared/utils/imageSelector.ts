import {
  IMAGE_ASSET_BY_ID,
  IMAGE_ASSETS,
  type ImageAsset,
  type ImageCategory,
  type ImageOrientation,
} from './imageManifest';

export type ImageFallbackIcon = 'ShieldCheck' | 'Cpu' | 'GraduationCap' | 'Users' | 'Sparkles';

export interface ImageQuery {
  subject?: string;
  category?: ImageCategory;
  tags?: string[];
  orientation?: ImageOrientation;
  excludeIds?: string[];
}

export interface ImageSelection {
  image: ImageAsset | null;
  fallbackIcon: ImageFallbackIcon;
}

const FALLBACK_ICONS: Record<ImageCategory, ImageFallbackIcon> = {
  cybersecurity: 'ShieldCheck',
  technology: 'Cpu',
  learning: 'GraduationCap',
  people: 'Users',
  illustrations: 'Sparkles',
};

const CATEGORY_KEYWORDS: Record<ImageCategory, string[]> = {
  cybersecurity: [
    'cyber',
    'cybersecurity',
    'security',
    'hacking',
    'hacker',
    'pentest',
    'penetration',
    'incident',
    'forensics',
    'soc',
    'threat',
    'firewall',
    'malware',
    'osint',
    'phishing',
    'ransomware',
  ],
  technology: [
    'technology',
    'tech',
    'server',
    'cloud',
    'infrastructure',
    'network',
    'networking',
    'code',
    'coding',
    'programming',
    'developer',
    'software',
    'terminal',
    'command',
    'linux',
    'computer',
  ],
  learning: [
    'learning',
    'learn',
    'course',
    'lesson',
    'class',
    'classroom',
    'study',
    'student',
    'workshop',
    'training',
    'education',
    'online',
  ],
  people: [
    'people',
    'person',
    'instructor',
    'teacher',
    'mentor',
    'educator',
    'team',
    'student',
    'learner',
    'portrait',
    'community',
  ],
  illustrations: ['illustration', 'illustrated', 'drawing', 'graphic'],
};

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const tokenize = (value: string): string[] => normalize(value).split(' ').filter(Boolean);

const assetSearchText = (asset: ImageAsset): string =>
  normalize([asset.id, asset.category, asset.title, asset.alt, asset.tags.join(' ')].join(' '));

export const getImageAsset = (id: string): ImageAsset | undefined => IMAGE_ASSET_BY_ID.get(id);

export const getImageFallbackIcon = (category: ImageCategory | undefined): ImageFallbackIcon =>
  category ? FALLBACK_ICONS[category] : 'Sparkles';

export const inferImageCategory = (subject: string): ImageCategory | undefined => {
  const tokens = new Set(tokenize(subject));

  if (tokens.has('illustration') || tokens.has('illustrated')) return 'illustrations';

  let best: { category: ImageCategory; score: number } | undefined;

  for (const category of Object.keys(CATEGORY_KEYWORDS) as ImageCategory[]) {
    const score = CATEGORY_KEYWORDS[category].reduce(
      (total, keyword) => total + (tokens.has(keyword) ? 1 : 0),
      0,
    );

    if (score > 0 && (!best || score > best.score)) {
      best = { category, score };
    }
  }

  return best?.category;
};

export const scoreImageAsset = (asset: ImageAsset, query: ImageQuery): number => {
  const category = query.category ?? (query.subject ? inferImageCategory(query.subject) : undefined);
  let score = 0;

  if (category && asset.category === category) score += 50;
  if (query.orientation && asset.orientation === query.orientation) score += 20;

  const assetTags = new Set(asset.tags.map(normalize));
  for (const tag of query.tags ?? []) {
    if (assetTags.has(normalize(tag))) score += 15;
  }

  if (query.subject) {
    const assetTokens = new Set(tokenize(assetSearchText(asset)));
    for (const token of tokenize(query.subject)) {
      if (assetTokens.has(token)) score += 6;
    }
  }

  return score;
};

export const selectImageAssets = (query: ImageQuery = {}, limit = 3): ImageAsset[] => {
  const excluded = new Set(query.excludeIds ?? []);

  return IMAGE_ASSETS.filter((asset) => !excluded.has(asset.id))
    .map((asset) => ({ asset, score: scoreImageAsset(asset, query) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.asset.id.localeCompare(b.asset.id))
    .slice(0, Math.max(0, limit))
    .map(({ asset }) => asset);
};

export const selectImageAsset = (query: ImageQuery = {}): ImageAsset | null =>
  selectImageAssets(query, 1)[0] ?? null;

export const resolveImageAsset = (query: ImageQuery = {}): ImageSelection => ({
  image: selectImageAsset(query),
  fallbackIcon: getImageFallbackIcon(query.category ?? (query.subject ? inferImageCategory(query.subject) : undefined)),
});
