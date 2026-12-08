import { Product } from '../types';

export const QUICK_SEARCH_SUGGESTIONS = [
  'بسكويت',
  'شوكولاتة',
  'قهوة',
  'عطر',
  'سيروم',
  'برجر',
  'شاي',
  'حليب',
];

const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function normalizeArabicSearch(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String(ARABIC_INDIC_DIGITS.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim();
}

export function matchesProductSearch(product: Product, rawQuery: string): boolean {
  const normalizedQuery = normalizeArabicSearch(rawQuery);
  if (!normalizedQuery) return true;

  const tokens = normalizedQuery.split(' ').filter(Boolean);
  if (tokens.length === 0) return true;

  const writtenOfferText = product.offerPageItems?.length
    ? product.offerPageItems
        .map((it) => `${it.productName} ${it.size ?? ''} ${it.note ?? ''}`)
        .join(' ')
    : '';
  const summaryText = product.offerPageSummaries?.length
    ? product.offerPageSummaries.map((s) => s.pageTitle).join(' ')
    : '';

  const haystack = normalizeArabicSearch(
    [
      product.name,
      product.categoryLabel,
      product.moduleName ?? '',
      product.storeName ?? '',
      product.unit,
      product.barcode ?? '',
      product.description,
      writtenOfferText,
      summaryText,
    ].join(' ')
  );

  return tokens.every((token) => haystack.includes(token));
}

export function searchAndRankProducts(
  products: Product[],
  rawQuery: string,
  limit = 8
): { matches: Product[]; totalCount: number } {
  const normalizedQuery = normalizeArabicSearch(rawQuery);
  if (!normalizedQuery) {
    return { matches: [], totalCount: 0 };
  }

  const matched = products.filter((product) =>
    matchesProductSearch(product, normalizedQuery)
  );

  const scored = matched
    .map((product) => {
      const normName = normalizeArabicSearch(product.name);
      const normBarcode = normalizeArabicSearch(product.barcode ?? '');
      let score = 0;

      if (normBarcode && normBarcode === normalizedQuery) score += 1000;
      else if (normBarcode && normBarcode.includes(normalizedQuery)) score += 600;

      if (normName.startsWith(normalizedQuery)) score += 300;
      else if (normName.includes(normalizedQuery)) score += 180;

      if (product.hasRealImage) score += 40;
      if (product.originalPrice && product.originalPrice > product.price) {
        score += 15;
      }

      return { product, score };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.product.sourceOrder - b.product.sourceOrder;
    });

  return {
    matches: scored.slice(0, limit).map((entry) => entry.product),
    totalCount: matched.length,
  };
}
