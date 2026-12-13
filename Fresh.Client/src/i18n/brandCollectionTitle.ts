import type { TranslationKey } from './translations';

const COLLECTION_TRANSLATION_KEYS: Record<number, TranslationKey> = {
  1: 'brands.collection.1',
  2: 'brands.collection.2',
  3: 'brands.collection.3',
  4: 'brands.collection.4',
  5: 'brands.collection.5',
  6: 'brands.collection.6',
  7: 'brands.collection.7',
  8: 'brands.collection.8',
};

export function getBrandCollectionTitle(
  collectionId: number,
  fallback: string,
  translate: (key: TranslationKey) => string,
): string {
  const key = COLLECTION_TRANSLATION_KEYS[collectionId];
  return key ? translate(key) : fallback;
}
