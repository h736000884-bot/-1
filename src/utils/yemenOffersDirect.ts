import { Capacitor } from '@capacitor/core';
import { OfferPageItem, OfferPageSummary } from '../types';
import { YemenOffersRawRow } from './parseCatalog';

const YEMENOFFERS_ORIGIN = 'https://yemenoffers.online';
const HOSTED_API_ORIGIN =
  import.meta.env.VITE_API_BASE_URL ||
  'https://ais-pre-iwhxykkmtwxjiw6setbii6-763520292281.europe-west1.run.app';
const YEMENOFFERS_CACHE_KEY = 'yemenoffers_supermarket_cache_v1';
const YEMENOFFERS_ITEMS_CACHE_KEY = 'yemenoffers_written_items_v1';

export function isNativeApkRuntime(): boolean {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function getApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  if (isNativeApkRuntime()) {
    return `${HOSTED_API_ORIGIN}${cleanPath}`;
  }
  return cleanPath;
}

function resolveYemenOffersImageUrl(rawPath: string): string {
  const trimmed = rawPath.replace(/\\\//g, '/').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith(`${YEMENOFFERS_ORIGIN}/`)) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return '';
  return `${YEMENOFFERS_ORIGIN}/${trimmed.replace(/^\/+/, '')}`;
}

function parseSupermarketHtmlDirect(html: string): YemenOffersRawRow[] {
  const parsed: YemenOffersRawRow[] = [];
  const chunks = html.split('<div class="card offer-card');
  const decode = (s: string) =>
    s
      .replace(/<[^>]+>/g, ' ')
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, ' ')
      .trim();

  for (let i = 1; i < chunks.length; i += 1) {
    const card = chunks[i].slice(0, 4500);
    const storeMatch = card.match(
      /href="\/store\/(\d+)"[^>]*class="[^"]*store-badge[^"]*"[^>]*>([\s\S]*?)<\/a>/i
    );
    const offerMatch = card.match(/href="\/offer\/(\d+)"/i);
    const titleMatch = card.match(/<h6[^>]*>([\s\S]*?)<\/h6>/i);
    const expiryMatch = card.match(/hourglass_empty<\/span>([^<]+)</i);
    const catMatch = card.match(/shopping_cart<\/span>([^<]+)</i);
    const thumbMatch = card.match(/<img[^>]+src="([^"]+)"/i);
    const galleryMatch = card.match(/openGallery\((\[[\s\S]*?\]),\s*0\)/i);

    const offerId = offerMatch?.[1] ? Number(offerMatch[1]) : undefined;
    const title = titleMatch?.[1] ? decode(titleMatch[1]) : '';
    if (!offerId || !title) continue;

    let galleryPaths: string[] = [];
    if (galleryMatch?.[1]) {
      try {
        const arr = JSON.parse(galleryMatch[1].replace(/&quot;/g, '"'));
        if (Array.isArray(arr)) {
          galleryPaths = arr
            .filter((p): p is string => typeof p === 'string')
            .map(resolveYemenOffersImageUrl)
            .filter(Boolean);
        }
      } catch {
        galleryPaths = [];
      }
    }

    const thumbUrl = thumbMatch?.[1]
      ? resolveYemenOffersImageUrl(thumbMatch[1])
      : '';
    const main = galleryPaths[0] || thumbUrl;
    const additional = galleryPaths.length > 1 ? galleryPaths.slice(1) : [];

    parsed.push({
      id: offerId,
      title,
      expiry_date: expiryMatch?.[1] ? decode(expiryMatch[1]) : '',
      images: {
        main,
        additional,
        count: galleryPaths.length || (main ? 1 : 0),
      },
      store: {
        id: storeMatch?.[1] ? Number(storeMatch[1]) : undefined,
        name: storeMatch?.[2] ? decode(storeMatch[2]) : 'سوبرماركت',
      },
      category: {
        id: 4,
        name: catMatch?.[1] ? decode(catMatch[1]) : 'سوبرماركت',
      },
    });
  }

  return parsed;
}

export function readCachedSupermarketOffers(): YemenOffersRawRow[] {
  try {
    const raw = localStorage.getItem(YEMENOFFERS_CACHE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as YemenOffersRawRow[]) : [];
  } catch {
    return [];
  }
}

function saveCachedSupermarketOffers(rows: YemenOffersRawRow[]): void {
  if (rows.length === 0) return;
  try {
    localStorage.setItem(YEMENOFFERS_CACHE_KEY, JSON.stringify(rows));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchSupermarketOffersAuto(): Promise<YemenOffersRawRow[]> {
  const isNative = isNativeApkRuntime();

  // 1. On standard web runtime, prefer local Express proxy first
  if (!isNative) {
    try {
      const localRes = await fetch('/api/yemenoffers/fetch-catalog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: 'supermarket' }),
      });
      if (localRes.ok) {
        const json = (await localRes.json().catch(() => null)) as {
          ok?: boolean;
          items?: YemenOffersRawRow[];
        } | null;
        if (json?.ok && Array.isArray(json.items) && json.items.length > 0) {
          saveCachedSupermarketOffers(json.items);
          return json.items;
        }
      }
    } catch {
      // Fallback below
    }
  }

  // 2. Direct fetch from yemenoffers.online (runs natively inside Capacitor APK via CapacitorHttp without CORS)
  try {
    const [apiRes, htmlRes] = await Promise.all([
      fetch(`${YEMENOFFERS_ORIGIN}/api/v1/offers?category_id=4&limit=100`, {
        headers: { Accept: 'application/json' },
      }).catch(() => null),
      fetch(`${YEMENOFFERS_ORIGIN}/category/supermarket`, {
        headers: { Accept: 'text/html' },
      }).catch(() => null),
    ]);

    const merged = new Map<string, YemenOffersRawRow>();
    if (apiRes && apiRes.ok) {
      const apiJson = (await apiRes.json().catch(() => null)) as {
        data?: YemenOffersRawRow[];
      } | null;
      if (Array.isArray(apiJson?.data)) {
        for (const row of apiJson.data) {
          if (row.id !== undefined) merged.set(String(row.id), row);
        }
      }
    }

    if (htmlRes && htmlRes.ok) {
      const html = await htmlRes.text();
      for (const row of parseSupermarketHtmlDirect(html)) {
        if (row.id !== undefined && !merged.has(String(row.id))) {
          merged.set(String(row.id), row);
        }
      }
    }

    const directRows = Array.from(merged.values());
    if (directRows.length > 0) {
      saveCachedSupermarketOffers(directRows);
      return directRows;
    }
  } catch {
    // Fallback to hosted backend below
  }

  // 3. Fallback to hosted server endpoint (accessible from APK with CORS enabled)
  try {
    const hostedRes = await fetch(
      `${HOSTED_API_ORIGIN}/api/yemenoffers/fetch-catalog`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ category: 'supermarket' }),
      }
    );
    if (hostedRes.ok) {
      const json = (await hostedRes.json().catch(() => null)) as {
        ok?: boolean;
        items?: YemenOffersRawRow[];
      } | null;
      if (json?.ok && Array.isArray(json.items) && json.items.length > 0) {
        saveCachedSupermarketOffers(json.items);
        return json.items;
      }
    }
  } catch {
    // Fallback to local cache
  }

  return readCachedSupermarketOffers();
}

export type FlyerAnalysisItem = OfferPageItem;

export interface FlyerAnalysisResult {
  ok: boolean;
  message?: string;
  analyzedPages?: number;
  totalPages?: number;
  totalItemsExtracted?: number;
  matchedItemsCount?: number;
  totalOfferPrice?: number;
  totalPlatformPrice?: number;
  totalSavingsAmount?: number;
  pageSummaries?: OfferPageSummary[];
  items?: FlyerAnalysisItem[];
}

export function readAllCachedWrittenOfferItems(): Record<
  string,
  FlyerAnalysisResult
> {
  try {
    const raw = localStorage.getItem(YEMENOFFERS_ITEMS_CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, FlyerAnalysisResult>)
      : {};
  } catch {
    return {};
  }
}

export function readCachedWrittenOfferItems(
  offerId: string
): FlyerAnalysisResult | null {
  const all = readAllCachedWrittenOfferItems();
  return all[offerId] ?? null;
}

export function saveCachedWrittenOfferItems(
  offerId: string,
  result: FlyerAnalysisResult
): void {
  if (!result.items || result.items.length === 0) return;
  try {
    const all = readAllCachedWrittenOfferItems();
    all[offerId] = result;
    localStorage.setItem(YEMENOFFERS_ITEMS_CACHE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

export async function analyzeOfferFlyerWithPlatform(
  offerId: string,
  imageUrls: string[],
  forceRefresh = false
): Promise<FlyerAnalysisResult> {
  if (!forceRefresh) {
    const cached = readCachedWrittenOfferItems(offerId);
    if (cached && cached.items && cached.items.length > 0) {
      const targetPages = Math.min(15, imageUrls.length);
      if ((cached.analyzedPages ?? 0) >= targetPages) {
        return cached;
      }
    }
  }

  const res = await fetch(getApiUrl('/api/yemenoffers/analyze-offer'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ offerId, imageUrls, forceRefresh }),
  });
  const data = (await res.json().catch(() => null)) as FlyerAnalysisResult | null;
  if (!res.ok || !data?.ok) {
    throw new Error(
      data?.message || 'تعذر قراءة صفحات العرض واستخراج الأصناف المكتوبة حالياً.'
    );
  }
  saveCachedWrittenOfferItems(offerId, data);
  return data;
}
