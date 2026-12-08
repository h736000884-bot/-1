import { Product } from '../types';

export interface OfferPriceComparisonRow {
  id: string;
  offerName: string;
  storeName: string;
  moduleName: string;
  offerPrice: number;
  platformPrice: number;
  platformReferenceName: string;
  savingsAmount: number;
  savingsPercent: number;
  comparisonType: 'discount' | 'cross-store';
  product: Product;
}

export interface OfferComparisonSummary {
  totalDealsCount: number;
  totalPlatformValue: number;
  totalOfferValue: number;
  totalSavingsAmount: number;
  averageSavingsPercent: number;
  bestSavingsRow: OfferPriceComparisonRow | null;
  rows: OfferPriceComparisonRow[];
}

function normalizeArabicTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildPlatformOfferComparisons(
  products: Product[],
  maxRows = 60
): OfferComparisonSummary {
  const pricedProducts = products.filter((p) => p.price > 0);
  const rows: OfferPriceComparisonRow[] = [];
  const seenIds = new Set<string>();

  // Index baseline platform prices (Suliman + Tawfeer) by normalized token signature
  const baselinePool = pricedProducts.filter(
    (p) =>
      p.sourceSite === undefined ||
      p.sourceSite === 'suliman' ||
      p.sourceSite === 'tawfeer'
  );

  const baselineByExact = new Map<string, Product>();
  const baselineTokenMap = new Map<string, Product[]>();

  for (const item of baselinePool) {
    const norm = normalizeArabicTitle(item.name);
    if (!baselineByExact.has(norm)) {
      baselineByExact.set(norm, item);
    }
    const tokens = norm.split(' ').filter((w) => w.length >= 3);
    for (const tok of tokens.slice(0, 3)) {
      const bucket = baselineTokenMap.get(tok);
      if (bucket) {
        if (bucket.length < 40) bucket.push(item);
      } else {
        baselineTokenMap.set(tok, [item]);
      }
    }
  }

  for (const product of pricedProducts) {
    // 1. Direct discount comparison inside the product itself (originalPrice vs offer price)
    if (product.originalPrice && product.originalPrice > product.price) {
      const savingsAmount = product.originalPrice - product.price;
      const savingsPercent = Math.round(
        (savingsAmount / product.originalPrice) * 100
      );
      seenIds.add(product.id);
      rows.push({
        id: product.id,
        offerName: product.name,
        storeName: product.storeName || product.moduleName || 'سليمان بلس',
        moduleName: product.moduleName || 'عروض المنصة',
        offerPrice: product.price,
        platformPrice: product.originalPrice,
        platformReferenceName: 'السعر الأصلي بالمنصة',
        savingsAmount,
        savingsPercent,
        comparisonType: 'discount',
        product,
      });
      continue;
    }

    // 2. Cross-store comparison for external hypermarket products against Suliman/Tawfeer baseline
    if (
      product.sourceSite &&
      product.sourceSite !== 'suliman' &&
      product.sourceSite !== 'tawfeer'
    ) {
      const norm = normalizeArabicTitle(product.name);
      const exact = baselineByExact.get(norm);
      let matchedBase: Product | null = exact ?? null;

      if (!matchedBase) {
        const tokens = norm.split(' ').filter((w) => w.length >= 3);
        const candidates = new Set<Product>();
        for (const tok of tokens.slice(0, 3)) {
          for (const b of baselineTokenMap.get(tok) ?? []) {
            candidates.add(b);
          }
        }
        let bestOverlap = 0;
        for (const cand of candidates) {
          const candNorm = normalizeArabicTitle(cand.name);
          const candTokens = candNorm.split(' ').filter((w) => w.length >= 3);
          let hits = 0;
          for (const tok of tokens) {
            if (candTokens.includes(tok)) hits += 1;
          }
          if (hits >= 3 && hits > bestOverlap && cand.price > product.price) {
            bestOverlap = hits;
            matchedBase = cand;
          }
        }
      }

      if (matchedBase && matchedBase.price > product.price) {
        const savingsAmount = matchedBase.price - product.price;
        const savingsPercent = Math.round(
          (savingsAmount / matchedBase.price) * 100
        );
        if (savingsPercent > 0 && savingsPercent <= 80) {
          seenIds.add(product.id);
          rows.push({
            id: product.id,
            offerName: product.name,
            storeName: product.storeName || product.moduleName || 'متجر خارجي',
            moduleName: product.moduleName || 'مقارنة المتاجر',
            offerPrice: product.price,
            platformPrice: matchedBase.price,
            platformReferenceName: matchedBase.name,
            savingsAmount,
            savingsPercent,
            comparisonType: 'cross-store',
            product,
          });
        }
      }
    }
  }

  rows.sort((a, b) => b.savingsAmount - a.savingsAmount);

  const totalDealsCount = rows.length;
  const totalPlatformValue = rows.reduce((s, r) => s + r.platformPrice, 0);
  const totalOfferValue = rows.reduce((s, r) => s + r.offerPrice, 0);
  const totalSavingsAmount = rows.reduce((s, r) => s + r.savingsAmount, 0);
  const averageSavingsPercent =
    totalDealsCount > 0
      ? Math.round(
          rows.reduce((s, r) => s + r.savingsPercent, 0) / totalDealsCount
        )
      : 0;

  return {
    totalDealsCount,
    totalPlatformValue,
    totalOfferValue,
    totalSavingsAmount,
    averageSavingsPercent,
    bestSavingsRow: rows[0] ?? null,
    rows: rows.slice(0, maxRows),
  };
}
