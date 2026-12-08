import { GoogleGenAI, Type } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const QEU_API_ORIGIN = 'https://api.qeu.app';
const TAWFEER_API_ORIGIN = 'https://www.tawfeerhyper.com';
const SULIMAN_API_ORIGIN = 'https://sulimanplus.com';
const TAIBAH_ORIGIN = 'https://taibah-hm.com';
const SMSM_ORIGIN = 'https://smsm.market';
const YEMENFIY_ORIGIN = 'https://yemenfiy.com';
const YEMENOFFERS_ORIGIN = 'https://yemenoffers.online';
const MANDRAIN_ORIGIN = 'https://mandrain.com';
const AZAB_ORIGIN = 'https://azab-online.com';
const PORT = Number(process.env.PORT) || 3000;

function isCloudflareBlock(status: number, bodyText: string): boolean {
  if (status !== 403 && status !== 503) return false;
  return /cloudflare|cf-browser-verification|attention required|just a moment/i.test(
    bodyText
  );
}

function extractTokenFromBody(data: unknown): string | null {
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  const candidates = [
    obj.accessToken,
    obj.access_token,
    obj.token,
    (obj.data as Record<string, unknown> | undefined)?.accessToken,
    (obj.data as Record<string, unknown> | undefined)?.access_token,
    (obj.data as Record<string, unknown> | undefined)?.token,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim().length > 10) {
      return c.trim();
    }
  }
  return null;
}

function extractItemsArray(data: unknown): Record<string, unknown>[] | null {
  if (Array.isArray(data)) {
    return data.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
  }
  if (!data || typeof data !== 'object') return null;
  const obj = data as Record<string, unknown>;
  const nestedData =
    obj.data && typeof obj.data === 'object' && !Array.isArray(obj.data)
      ? (obj.data as Record<string, unknown>)
      : null;

  const candidates = [
    obj.products,
    obj.items,
    obj.data,
    obj.rows,
    obj.results,
    nestedData?.products,
    nestedData?.items,
    nestedData?.rows,
    nestedData?.data,
  ];
  for (const c of candidates) {
    if (Array.isArray(c)) {
      return c.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
    }
  }
  return null;
}

function getRowIdentity(item: Record<string, unknown>, fallbackIdx: number): string {
  const idVal = item.id ?? item.product_id ?? item.productId ?? item.sku ?? item.slug ?? item.barcode;
  if (idVal !== undefined && idVal !== null && String(idVal).trim() !== '') {
    return String(idVal).trim();
  }
  const titleVal = item.name ?? item.title ?? item.name_ar ?? '';
  return `${String(titleVal).trim()}::${fallbackIdx}`;
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  const PUBLIC_CATALOG_CORS_PREFIXES = [
    '/api/yemenoffers/',
    '/api/taibah/',
    '/api/smsm/',
    '/api/yemenfiy/',
    '/api/mandrain/',
    '/api/azab/',
  ];

  app.use((req: Request, res: Response, next) => {
    const isPublicCatalogRoute = PUBLIC_CATALOG_CORS_PREFIXES.some((prefix) =>
      req.path.startsWith(prefix)
    );
    if (isPublicCatalogRoute) {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
    }
    next();
  });

  app.post('/api/qeu/login', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        portal?: string;
        identifier?: string;
        password?: string;
      };
      const portal = body.portal === 'store' ? 'store' : 'admin';
      const identifier = typeof body.identifier === 'string' ? body.identifier.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!identifier || !password) {
        res.status(400).json({
          ok: false,
          message: 'يرجى إدخال البريد الإلكتروني أو رقم الجوال وكلمة المرور.',
        });
        return;
      }

      const targetPath =
        portal === 'store' ? '/v1/inventory/login' : '/v1/admin/auth/login';
      const payload =
        portal === 'store'
          ? {
              email: identifier,
              username: identifier,
              phone: identifier,
              password,
            }
          : {
              email: identifier,
              password,
            };

      const upstream = await fetch(`${QEU_API_ORIGIN}${targetPath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const rawText = await upstream.text();
      let parsed: unknown = null;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }

      const token = extractTokenFromBody(parsed);
      if (!upstream.ok || !token) {
        const msg =
          parsed &&
          typeof parsed === 'object' &&
          typeof (parsed as Record<string, unknown>).message === 'string'
            ? String((parsed as Record<string, unknown>).message)
            : 'فشل تسجيل الدخول في كيو. تأكد من صحة البيانات أو البوابة المختارة.';
        res.status(upstream.ok ? 401 : upstream.status).json({
          ok: false,
          message: msg,
        });
        return;
      }

      res.json({ ok: true, token });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم كيو حالياً. حاول مجدداً.',
      });
    }
  });

  app.post('/api/qeu/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      const bodyToken =
        typeof (req.body as { token?: unknown } | undefined)?.token === 'string'
          ? String((req.body as { token?: string }).token)
          : '';
      const rawToken = (authHeader || bodyToken).replace(/^Bearer\s+/i, '').trim();

      if (!rawToken || rawToken.length < 10) {
        res.status(401).json({
          ok: false,
          message: 'يرجى توفير رمز الجلسة (Token) أو تسجيل الدخول أولاً.',
        });
        return;
      }

      const candidateEndpoints = [
        '/v1/customer/products',
        '/v1/admin/products',
        '/dashboard/v1/products',
        '/v1/inventory/products',
        '/v1/products',
      ];

      let matchedEndpoint: string | null = null;
      let firstPageItems: Record<string, unknown>[] = [];
      let lastErrorStatus = 401;

      for (const endpoint of candidateEndpoints) {
        const testUrl = `${QEU_API_ORIGIN}${endpoint}?page=1&limit=100&pageSize=100&per_page=100`;
        const resp = await fetch(testUrl, {
          headers: {
            Authorization: `Bearer ${rawToken}`,
            Accept: 'application/json',
          },
        });

        if (!resp.ok) {
          lastErrorStatus = resp.status;
          continue;
        }

        const json = await resp.json().catch(() => null);
        const extracted = extractItemsArray(json);
        if (extracted) {
          matchedEndpoint = endpoint;
          firstPageItems = extracted;
          break;
        }
      }

      if (!matchedEndpoint) {
        res.status(lastErrorStatus === 403 ? 403 : 401).json({
          ok: false,
          message:
            lastErrorStatus === 403
              ? 'الحساب لا يملك صلاحية قراءة قائمة الأصناف في كيو.'
              : 'انتهت صلاحية رمز الجلسة أو الرمز غير صالح.',
        });
        return;
      }

      const allItems: Record<string, unknown>[] = [];
      const seenKeys = new Set<string>();

      const pushUnique = (rows: Record<string, unknown>[], pageNum: number): number => {
        let added = 0;
        for (let i = 0; i < rows.length; i += 1) {
          const item = rows[i];
          const key = getRowIdentity(item, pageNum * 1000 + i);
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          allItems.push(item);
          added += 1;
        }
        return added;
      };

      pushUnique(firstPageItems, 1);

      if (firstPageItems.length >= 20) {
        for (let page = 2; page <= 150; page += 1) {
          const url = `${QEU_API_ORIGIN}${matchedEndpoint}?page=${page}&limit=100&pageSize=100&per_page=100&offset=${
            (page - 1) * 100
          }`;
          const resp = await fetch(url, {
            headers: {
              Authorization: `Bearer ${rawToken}`,
              Accept: 'application/json',
            },
          });
          if (!resp.ok) break;
          const json = await resp.json().catch(() => null);
          const rows = extractItemsArray(json);
          if (!rows || rows.length === 0) break;
          const newlyAdded = pushUnique(rows, page);
          if (newlyAdded === 0 || rows.length < 20) break;
        }
      }

      res.json({
        ok: true,
        endpoint: matchedEndpoint,
        totalFetched: allItems.length,
        items: allItems,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر جلب الأصناف من خادم كيو. حاول مجدداً.',
      });
    }
  });

  app.post('/api/tawfeer/login', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        identifier?: string;
        password?: string;
        cfClearance?: string;
      };
      const identifier =
        typeof body.identifier === 'string' ? body.identifier.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';
      const cfClearance =
        typeof body.cfClearance === 'string' ? body.cfClearance.trim() : '';

      if (!identifier || !password) {
        res.status(400).json({
          ok: false,
          message: 'يرجى إدخال البريد الإلكتروني أو رقم الجوال وكلمة المرور.',
        });
        return;
      }

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        lang: 'ar',
        'User-Agent': 'Dart/3.4 (dart:io)',
      };
      if (cfClearance) {
        headers.Cookie = `cf_clearance=${cfClearance.replace(/[\r\n;]/g, '')}`;
      }

      const upstream = await fetch(`${TAWFEER_API_ORIGIN}/api/v1/auth/login`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          email: identifier,
          email_or_phone: identifier,
          phone: identifier,
          password,
        }),
        signal: AbortSignal.timeout(12000),
      });

      const rawText = await upstream.text();
      if (isCloudflareBlock(upstream.status, rawText)) {
        res.status(403).json({
          ok: false,
          cloudflareBlocked: true,
          message:
            'خادم توفير هايبر محمي بجدار Cloudflare ضد الطلبات من الخوادم السحابية. يمكنك استيراد كامل الـ 24,000 صنف عبر ملف Excel/JSON من تبويب الاستيراد أو إضافة cf_clearance من متصفحك.',
        });
        return;
      }

      let parsed: unknown = null;
      try {
        parsed = JSON.parse(rawText);
      } catch {
        parsed = null;
      }

      const token = extractTokenFromBody(parsed);
      if (!upstream.ok || !token) {
        const msg =
          parsed &&
          typeof parsed === 'object' &&
          typeof (parsed as Record<string, unknown>).message === 'string'
            ? String((parsed as Record<string, unknown>).message)
            : 'تعذر تسجيل الدخول في تطبيق توفير هايبر. تأكد من صحة البيانات.';
        res.status(upstream.ok ? 401 : upstream.status).json({
          ok: false,
          message: msg,
        });
        return;
      }

      res.json({ ok: true, token });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم تطبيق توفير هايبر حالياً.',
      });
    }
  });

  app.post('/api/tawfeer/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      const body = (req.body ?? {}) as { token?: unknown; cfClearance?: unknown };
      const bodyToken = typeof body.token === 'string' ? body.token : '';
      const rawToken = (authHeader || bodyToken).replace(/^Bearer\s+/i, '').trim();
      const cfClearance =
        typeof body.cfClearance === 'string' ? body.cfClearance.trim() : '';

      const baseHeaders: Record<string, string> = {
        Accept: 'application/json',
        lang: 'ar',
        'User-Agent': 'Dart/3.4 (dart:io)',
      };
      if (rawToken.length >= 10) {
        baseHeaders.Authorization = `Bearer ${rawToken}`;
      }
      if (cfClearance) {
        baseHeaders.Cookie = `cf_clearance=${cfClearance.replace(/[\r\n;]/g, '')}`;
      }

      const candidatePaths = [
        '/api/v1/products/latest',
        '/api/v1/products/best-sellings',
        '/api/v1/products/top-rated',
        '/api/v1/products/discounted-product',
      ];

      let matchedEndpoint: string | null = null;
      let firstRows: Record<string, unknown>[] = [];
      let sawCloudflareBlock = false;
      let lastStatus = 502;

      for (const endpoint of candidatePaths) {
        const testUrl = `${TAWFEER_API_ORIGIN}${endpoint}?limit=100&offset=1`;
        const resp = await fetch(testUrl, {
          headers: baseHeaders,
          signal: AbortSignal.timeout(12000),
        });
        const text = await resp.text();
        if (isCloudflareBlock(resp.status, text)) {
          sawCloudflareBlock = true;
          lastStatus = 403;
          continue;
        }
        if (!resp.ok) {
          lastStatus = resp.status;
          continue;
        }
        let json: unknown = null;
        try {
          json = JSON.parse(text);
        } catch {
          json = null;
        }
        const extracted = extractItemsArray(json);
        if (extracted && extracted.length > 0) {
          matchedEndpoint = endpoint;
          firstRows = extracted;
          break;
        }
      }

      if (!matchedEndpoint) {
        res.status(sawCloudflareBlock ? 403 : lastStatus).json({
          ok: false,
          cloudflareBlocked: sawCloudflareBlock,
          message: sawCloudflareBlock
            ? 'خادم توفير هايبر (tawfeerhyper.com) يحظر السحب التلقائي عبر Cloudflare من السحابة. يمكنك استيراد كامل الـ 24,000 صنف فوراً عبر رفع ملف Excel أو JSON في التبويب المجاور.'
            : 'لم يرجع خادم توفير هايبر قائمة أصناف صالحة. تحقق من الجلسة أو صلاحية الحساب.',
        });
        return;
      }

      const allItems: Record<string, unknown>[] = [];
      const seenKeys = new Set<string>();
      const pushUnique = (rows: Record<string, unknown>[], pageNum: number) => {
        let added = 0;
        for (let i = 0; i < rows.length; i += 1) {
          const item = rows[i];
          const key = getRowIdentity(item, pageNum * 1000 + i);
          if (seenKeys.has(key)) continue;
          seenKeys.add(key);
          allItems.push(item);
          added += 1;
        }
        return added;
      };

      pushUnique(firstRows, 1);

      for (let page = 2; page <= 260; page += 1) {
        const url = `${TAWFEER_API_ORIGIN}${matchedEndpoint}?limit=100&offset=${page}`;
        const resp = await fetch(url, {
          headers: baseHeaders,
          signal: AbortSignal.timeout(12000),
        });
        if (!resp.ok) break;
        const json = await resp.json().catch(() => null);
        const rows = extractItemsArray(json);
        if (!rows || rows.length === 0) break;
        const newlyAdded = pushUnique(rows, page);
        if (newlyAdded === 0 || rows.length < 20) break;
      }

      res.json({
        ok: true,
        endpoint: matchedEndpoint,
        totalFetched: allItems.length,
        items: allItems,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر جلب الأصناف من خادم توفير هايبر حالياً.',
      });
    }
  });

  app.post('/api/suliman/login', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as {
        identifier?: string;
        password?: string;
      };
      const identifier =
        typeof body.identifier === 'string' ? body.identifier.trim() : '';
      const password = typeof body.password === 'string' ? body.password : '';

      if (!identifier || !password) {
        res.status(400).json({
          ok: false,
          message: 'يرجى إدخال رقم الجوال أو البريد الإلكتروني وكلمة المرور.',
        });
        return;
      }

      const upstream = await fetch(`${SULIMAN_API_ORIGIN}/api/v1/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          'X-localization': 'ar',
        },
        body: JSON.stringify({
          email_or_phone: identifier,
          phone: identifier,
          email: identifier,
          password,
        }),
        signal: AbortSignal.timeout(12000),
      });

      const parsed = await upstream.json().catch(() => null);
      const token = extractTokenFromBody(parsed);
      if (!upstream.ok || !token) {
        res.status(upstream.ok ? 401 : upstream.status).json({
          ok: false,
          message: 'تعذر تسجيل الدخول في سليمان بلس. تأكد من صحة البيانات.',
        });
        return;
      }

      res.json({ ok: true, token });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم سليمان بلس حالياً.',
      });
    }
  });

  app.post('/api/suliman/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers.authorization ?? '';
      const body = (req.body ?? {}) as {
        modules?: unknown;
        token?: unknown;
      };
      const bodyToken = typeof body.token === 'string' ? body.token : '';
      const rawToken = (authHeader || bodyToken).replace(/^Bearer\s+/i, '').trim();

      const requestedSet = new Set<string>(
        Array.isArray(body.modules)
          ? body.modules.filter((m): m is string => typeof m === 'string')
          : ['hyper', 'mall', 'mathaq']
      );
      if (requestedSet.size === 0) {
        requestedSet.add('hyper');
        requestedSet.add('mall');
        requestedSet.add('mathaq');
      }

      const moduleConfigs = [
        { id: 1, key: 'hyper', name: 'هايبر' },
        { id: 2, key: 'mall', name: 'مول' },
        { id: 6, key: 'mathaq', name: 'مذاق' },
      ].filter((m) => requestedSet.has(m.key));

      let zoneHeader = '[1]';
      try {
        const zRes = await fetch(`${SULIMAN_API_ORIGIN}/api/v1/zone/list`, {
          headers: { Accept: 'application/json' },
          signal: AbortSignal.timeout(8000),
        });
        if (zRes.ok) {
          const zones = (await zRes.json()) as { id?: number }[];
          const ids = Array.isArray(zones)
            ? zones
                .map((z) => z.id)
                .filter((id): id is number => typeof id === 'number')
            : [];
          if (ids.length > 0) zoneHeader = JSON.stringify(ids);
        }
      } catch {
        zoneHeader = '[1]';
      }

      const allItems: Record<string, unknown>[] = [];
      const seenIds = new Set<string>();
      const moduleTotals: Record<string, number> = {
        hyper: 0,
        mall: 0,
        mathaq: 0,
      };

      for (const mod of moduleConfigs) {
        const modHeaders: Record<string, string> = {
          Accept: 'application/json',
          moduleId: String(mod.id),
          zoneId: zoneHeader,
          'X-localization': 'ar',
        };
        if (rawToken.length >= 10) {
          modHeaders.Authorization = `Bearer ${rawToken}`;
        }

        const catNameById = new Map<number, string>();
        try {
          const catRes = await fetch(`${SULIMAN_API_ORIGIN}/api/v1/categories`, {
            headers: modHeaders,
            signal: AbortSignal.timeout(8000),
          });
          if (catRes.ok) {
            const cats = (await catRes.json()) as { id?: number; name?: string }[];
            if (Array.isArray(cats)) {
              for (const c of cats) {
                if (typeof c.id === 'number' && typeof c.name === 'string') {
                  catNameById.set(c.id, c.name);
                }
              }
            }
          }
        } catch {
          // Proceed without category map
        }

        const modFeeds = ['/api/v1/items/popular', '/api/v1/items/discounted'];
        for (const feedPath of modFeeds) {
          const pageSize = 200;
          let totalExpected = 6000;
          for (let offset = 1; offset <= 35; offset += 1) {
            const url = `${SULIMAN_API_ORIGIN}${feedPath}?limit=${pageSize}&offset=${offset}`;
            const resp = await fetch(url, {
              headers: modHeaders,
              signal: AbortSignal.timeout(12000),
            });
            if (!resp.ok) break;
            const json = (await resp.json().catch(() => null)) as {
              total_size?: number;
              products?: Record<string, unknown>[];
            } | null;

            const rows = Array.isArray(json?.products) ? json.products : [];
            if (typeof json?.total_size === 'number' && json.total_size > 0) {
              totalExpected = json.total_size;
            }
            if (rows.length === 0) break;

            for (const row of rows) {
              const rowId = String(row.id ?? '');
              if (!rowId || seenIds.has(rowId)) continue;
              seenIds.add(rowId);

              const catId =
                typeof row.category_id === 'number' ? row.category_id : undefined;
              const categoryName =
                (catId !== undefined ? catNameById.get(catId) : undefined) ??
                (typeof row.store_category_name === 'string'
                  ? row.store_category_name
                  : undefined);

              allItems.push({
                ...row,
                moduleId: mod.id,
                moduleKey: mod.key,
                moduleName: mod.name,
                categoryName,
              });
              moduleTotals[mod.key] = (moduleTotals[mod.key] ?? 0) + 1;
            }

            if (offset * pageSize >= totalExpected || rows.length < 20) break;
          }
        }
      }

      if (allItems.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع خادم سليمان بلس أصنافاً حالياً. حاول مجدداً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalFetched: allItems.length,
        moduleTotals,
        items: allItems,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر جلب الأصناف المباشرة من خادم سليمان بلس.',
      });
    }
  });

  app.post('/api/taibah/fetch-catalog', async (_req: Request, res: Response) => {
    try {
      const mergedById = new Map<
        string,
        {
          id: string;
          title: string;
          description: string;
          price: number;
          originalPrice?: number;
          sku?: string;
          imageUrl: string;
          productUrl: string;
          categoryName: string;
        }
      >();

      const extractNums = (htmlChunk: string): number[] => {
        const nums: number[] = [];
        for (const m of htmlChunk.matchAll(
          /woocommerce-Price-amount[^>]*>(?:<span[^>]*>[\s\S]*?<\/span>)?\s*([0-9,]+(?:\.\d+)?)/gi
        )) {
          const val = Number(m[1].replace(/,/g, ''));
          if (Number.isFinite(val) && val > 0) nums.push(val);
        }
        return nums;
      };

      // 1) Fetch published WordPress products JSON
      for (let page = 1; page <= 15; page += 1) {
        const wpRes = await fetch(
          `${TAIBAH_ORIGIN}/wp-json/wp/v2/product?per_page=100&page=${page}&_embed=wp:featuredmedia`,
          {
            headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(12000),
          }
        );
        if (!wpRes.ok) break;
        const list = (await wpRes.json().catch(() => null)) as
          | {
              id?: number;
              title?: { rendered?: string };
              link?: string;
              content?: { rendered?: string };
              excerpt?: { rendered?: string };
              _embedded?: {
                'wp:featuredmedia'?: { source_url?: string }[];
              };
            }[]
          | null;
        if (!Array.isArray(list) || list.length === 0) break;

        for (const item of list) {
          if (!item.id) continue;
          const id = String(item.id);
          const rawTitle = (item.title?.rendered ?? '').replace(/<[^>]+>/g, '').trim();
          const contentHtml = item.content?.rendered ?? '';
          const excerptHtml = item.excerpt?.rendered ?? '';
          const imgFromContent =
            contentHtml.match(/src=["'](https:\/\/taibah-hm\.com\/wp-content\/uploads\/[^"']+)["']/i)?.[1] ??
            '';
          const mediaUrl =
            item._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? imgFromContent;
          const desc = (excerptHtml || contentHtml)
            .replace(/<[^>]+>/g, ' ')
            .replace(/\s+/g, ' ')
            .trim();

          mergedById.set(id, {
            id,
            title: rawTitle,
            description: desc,
            price: 0,
            imageUrl: mediaUrl,
            productUrl: item.link ?? `${TAIBAH_ORIGIN}/?post_type=product&p=${id}`,
            categoryName: '',
          });
        }

        const totalPages = Number(wpRes.headers.get('x-wp-totalpages') ?? '1');
        if (page >= totalPages) break;
      }

      // 2) Crawl category pages to extract prices, SKUs, categories, and any missing items
      const homeHtml = await fetch(`${TAIBAH_ORIGIN}/`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(10000),
      })
        .then((r) => (r.ok ? r.text() : ''))
        .catch(() => '');

      const catUrls = new Set<string>();
      for (const m of homeHtml.matchAll(
        /https:\/\/taibah-hm\.com\/product-category\/[^"'#?]+/g
      )) {
        const clean = m[0].replace(/\/page\/\d+\/?$/, '/');
        catUrls.add(clean.endsWith('/') ? clean : `${clean}/`);
      }

      const categoryList = Array.from(catUrls).slice(0, 35);
      const parseCategoryHtml = (html: string, fallbackCatName: string) => {
        const body = html.includes('<body') ? html.slice(html.indexOf('<body')) : html;
        for (const match of body.matchAll(
          /<li\b[^>]*class="[^"]*\btype-product\b[^"]*"[^>]*>([\s\S]*?)<\/li>/gi
        )) {
          const card = match[0];
          const prodId =
            card.match(/data-product_id="(\d+)"/i)?.[1] ??
            card.match(/data-postID="post-(\d+)"/i)?.[1];
          if (!prodId) continue;

          const linkAndTitle =
            card.match(/<a[^>]+href="(https:\/\/taibah-hm\.com\/product\/[^"]+)"[^>]*aria-label="[^"]*&ldquo;([^"&]+)&rdquo;/i) ??
            card.match(/<h[234][^>]*class="[^"]*product-title[^"]*"[^>]*>\s*<a[^>]+href="(https:\/\/taibah-hm\.com\/product\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i);

          const productUrl =
            linkAndTitle?.[1] ??
            card.match(/href="(https:\/\/taibah-hm\.com\/product\/[^"]+)"/i)?.[1] ??
            '';
          const title = (linkAndTitle?.[2] ?? '').replace(/<[^>]+>/g, '').trim();
          const imageUrl =
            card.match(/<img[^>]+src="(https:\/\/taibah-hm\.com\/wp-content\/uploads\/[^"]+)"/i)?.[1] ??
            '';
          const sku = card.match(/data-product_sku="([^"]*)"/i)?.[1]?.trim() ?? '';

          const delBlock = card.match(/<del>([\s\S]*?)<\/del>/i)?.[1] ?? '';
          const insBlock = card.match(/<ins>([\s\S]*?)<\/ins>/i)?.[1] ?? '';
          const priceContainer =
            card.match(/class="[^"]*product-loop-price[^"]*"[^>]*>([\s\S]*?)<\/div>/i)?.[1] ??
            '';

          let price = 0;
          let originalPrice: number | undefined;
          const delNums = extractNums(delBlock);
          const insNums = extractNums(insBlock);
          if (insNums.length > 0) {
            price = insNums[0];
            if (delNums.length > 0 && delNums[0] > price) {
              originalPrice = delNums[0];
            }
          } else {
            const nums = extractNums(priceContainer);
            if (nums.length > 0) price = nums[0];
          }

          const existing = mergedById.get(prodId);
          if (existing) {
            mergedById.set(prodId, {
              ...existing,
              title: existing.title || title,
              price: price > 0 ? price : existing.price,
              originalPrice: originalPrice ?? existing.originalPrice,
              sku: sku || existing.sku,
              imageUrl: existing.imageUrl || imageUrl,
              productUrl: existing.productUrl || productUrl,
              categoryName: existing.categoryName || fallbackCatName,
            });
          } else if (title) {
            mergedById.set(prodId, {
              id: prodId,
              title,
              description: '',
              price,
              originalPrice,
              sku: sku || undefined,
              imageUrl,
              productUrl: productUrl || `${TAIBAH_ORIGIN}/?post_type=product&p=${prodId}`,
              categoryName: fallbackCatName,
            });
          }
        }
      };

      const batchSize = 5;
      for (let idx = 0; idx < categoryList.length; idx += batchSize) {
        const chunk = categoryList.slice(idx, idx + batchSize);
        await Promise.all(
          chunk.map(async (catUrl) => {
            const catSlug = decodeURIComponent(
              catUrl.split('/product-category/')[1] ?? ''
            )
              .replace(/\/+$/, '')
              .split('/')
              .pop()
              ?.replace(/-/g, ' ') ?? '';
            try {
              const firstRes = await fetch(catUrl, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(9000),
              });
              if (!firstRes.ok) return;
              const firstHtml = await firstRes.text();
              parseCategoryHtml(firstHtml, catSlug);

              const maxPageMatches = [...firstHtml.matchAll(/\/page\/(\d+)\//g)].map(
                (m) => Number(m[1])
              );
              const maxPage =
                maxPageMatches.length > 0
                  ? Math.min(5, Math.max(...maxPageMatches))
                  : 1;
              for (let p = 2; p <= maxPage; p += 1) {
                const pRes = await fetch(`${catUrl}page/${p}/`, {
                  headers: { 'User-Agent': 'Mozilla/5.0' },
                  signal: AbortSignal.timeout(8000),
                });
                if (!pRes.ok) break;
                const pHtml = await pRes.text();
                parseCategoryHtml(pHtml, catSlug);
              }
            } catch {
              // Skip failed category page
            }
          })
        );
      }

      const items = Array.from(mergedById.values()).filter((x) => x.title.trim() !== '');
      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع متجر طيبة هايبرماركت أصنافاً حالياً.',
        });
        return;
      }

      const pricedCount = items.filter((i) => i.price > 0).length;
      res.json({
        ok: true,
        totalFetched: items.length,
        pricedCount,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم طيبة هايبرماركت (taibah-hm.com).',
      });
    }
  });

  app.post('/api/smsm/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { mode?: string };
      const mode =
        body.mode === 'all'
          ? 'all'
          : body.mode === 'discounted'
          ? 'discounted'
          : 'quick';
      const dataFrom = mode === 'discounted' ? 'discounted' : 'latest';
      const maxPagesLimit = mode === 'all' ? 170 : mode === 'discounted' ? 20 : 25;

      const parseSmsmNum = (text: string): number => {
        const m = text.match(/([0-9,]+(?:\.\d+)?)/);
        if (!m) return 0;
        const val = Number(m[1].replace(/,/g, ''));
        return Number.isFinite(val) ? val : 0;
      };

      const fetchSmsmPage = async (pageNum: number) => {
        const url = `${SMSM_ORIGIN}/products?data_from=${dataFrom}&page=${pageNum}`;
        const resp = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
            'X-Requested-With': 'XMLHttpRequest',
            Accept: 'application/json',
          },
          signal: AbortSignal.timeout(12000),
        });
        if (!resp.ok) return null;
        return (await resp.json().catch(() => null)) as {
          total_product?: number;
          view?: string;
        } | null;
      };

      const first = await fetchSmsmPage(1);
      if (!first || typeof first.view !== 'string') {
        res.status(502).json({
          ok: false,
          message: 'تعذر قراءة قائمة المنتجات من متجر سمسم (smsm.market).',
        });
        return;
      }

      const totalReported = Number(first.total_product ?? 0) || 0;
      const estimatedPages = Math.max(1, Math.ceil(totalReported / 20));
      const targetPages = Math.min(maxPagesLimit, estimatedPages);

      const seenIds = new Set<string>();
      const items: {
        id: string;
        title: string;
        price: number;
        originalPrice?: number;
        discountBadge?: string;
        imageUrl: string;
        productUrl: string;
        inStock: boolean;
      }[] = [];

      const extractCards = (htmlView: string) => {
        const chunks = htmlView.split('<div class="product-single-hover');
        for (let i = 1; i < chunks.length; i += 1) {
          const card = chunks[i];
          const prodId = card.match(/data-product-id="(\d+)"/i)?.[1];
          const productUrl =
            card.match(/href="(https:\/\/smsm\.market\/product\/[^"]+)"/i)?.[1] ?? '';
          const id = prodId || productUrl;
          if (!id || seenIds.has(id)) continue;

          const detailsIdx = card.indexOf('single-product-details');
          const detailsPart = detailsIdx >= 0 ? card.slice(detailsIdx) : card;
          const titleRaw =
            detailsPart.match(/<a[^>]+href="https:\/\/smsm\.market\/product\/[^"]+"[^>]*>([\s\S]*?)<\/a>/i)?.[1] ??
            '';
          const title = titleRaw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
          if (!title) continue;

          const imageUrl =
            card.match(/<img[^>]+src="(https:\/\/smsm\.market\/[^"]+)"/i)?.[1] ?? '';
          const delText =
            detailsPart.match(/<del[^>]*>([\s\S]*?)<\/del>/i)?.[1] ?? '';
          const accentText =
            detailsPart.match(/<span[^>]*class="[^"]*text-accent[^"]*"[^>]*>([\s\S]*?)<\/span>/i)?.[1] ??
            '';

          const price = parseSmsmNum(accentText);
          const originalVal = parseSmsmNum(delText);
          const originalPrice = originalVal > price ? originalVal : undefined;
          const badge =
            card.match(/<span[^>]*class="[^"]*direction-ltr[^"]*"[^>]*>([\s\S]*?)<\/span>/i)?.[1]
              ?.replace(/<[^>]+>/g, '')
              .trim() || undefined;
          const inStock = !card.includes('out_fo_stock');

          seenIds.add(id);
          items.push({
            id,
            title,
            price,
            originalPrice,
            discountBadge: badge,
            imageUrl,
            productUrl: productUrl || `${SMSM_ORIGIN}/products`,
            inStock,
          });
        }
      };

      extractCards(first.view);

      const batchSize = 12;
      for (let start = 2; start <= targetPages; start += batchSize) {
        const pageNums: number[] = [];
        for (let p = start; p < start + batchSize && p <= targetPages; p += 1) {
          pageNums.push(p);
        }
        const results = await Promise.all(pageNums.map((p) => fetchSmsmPage(p)));
        for (const pageData of results) {
          if (pageData?.view) extractCards(pageData.view);
        }
      }

      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع متجر سمسم أصنافاً حالياً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalAvailable: totalReported || items.length,
        totalFetched: items.length,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم متجر سمسم (smsm.market).',
      });
    }
  });

  app.post('/api/yemenfiy/fetch-catalog', async (_req: Request, res: Response) => {
    try {
      const items: Record<string, unknown>[] = [];
      for (let page = 1; page <= 15; page += 1) {
        const resp = await fetch(
          `${YEMENFIY_ORIGIN}/wp-json/wc/store/v1/products?per_page=100&page=${page}`,
          {
            headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(12000),
          }
        );
        if (!resp.ok) break;
        const rows = (await resp.json().catch(() => null)) as
          | Record<string, unknown>[]
          | null;
        if (!Array.isArray(rows) || rows.length === 0) break;
        items.push(...rows);

        const totalPages = Number(resp.headers.get('x-wp-totalpages') ?? '1');
        if (page >= totalPages) break;
      }

      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع متجر يمنيفاي أصنافاً حالياً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalFetched: items.length,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم يمنيفاي (yemenfiy.com).',
      });
    }
  });

  app.post('/api/yemenoffers/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const requestedCategory =
        typeof req.body?.category === 'string' && req.body.category.trim()
          ? req.body.category.trim().toLowerCase()
          : 'supermarket';

      const resolveYemenOffersUrl = (rawPath: string): string => {
        const trimmed = rawPath.replace(/\\\//g, '/').trim();
        if (!trimmed) return '';
        if (trimmed.startsWith(`${YEMENOFFERS_ORIGIN}/`)) return trimmed;
        if (/^https?:\/\//i.test(trimmed)) return '';
        const cleaned = trimmed.replace(/^\/+/, '');
        return `${YEMENOFFERS_ORIGIN}/${cleaned}`;
      };

      const decodeHtmlText = (raw: string): string =>
        raw
          .replace(/<[^>]+>/g, ' ')
          .replace(/&quot;/g, '"')
          .replace(/&amp;/g, '&')
          .replace(/&lt;/g, '<')
          .replace(/&gt;/g, '>')
          .replace(/&#39;/g, "'")
          .replace(/\s+/g, ' ')
          .trim();

      const parseCategoryHtml = (html: string): Record<string, unknown>[] => {
        const parsed: Record<string, unknown>[] = [];
        const chunks = html.split('<div class="card offer-card');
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
          const title = titleMatch?.[1] ? decodeHtmlText(titleMatch[1]) : '';
          if (!offerId || !title) continue;

          let galleryPaths: string[] = [];
          if (galleryMatch?.[1]) {
            try {
              const rawJson = galleryMatch[1].replace(/&quot;/g, '"');
              const arr = JSON.parse(rawJson);
              if (Array.isArray(arr)) {
                galleryPaths = arr
                  .filter((p): p is string => typeof p === 'string')
                  .map((p) => resolveYemenOffersUrl(p))
                  .filter(Boolean);
              }
            } catch {
              galleryPaths = [];
            }
          }

          const thumbUrl = thumbMatch?.[1]
            ? resolveYemenOffersUrl(thumbMatch[1])
            : '';
          const mainImage = galleryPaths[0] || thumbUrl;
          const additionalImages =
            galleryPaths.length > 1 ? galleryPaths.slice(1) : [];

          parsed.push({
            id: offerId,
            title,
            expiry_date: expiryMatch?.[1] ? decodeHtmlText(expiryMatch[1]) : '',
            images: {
              main: mainImage,
              additional: additionalImages,
              count: galleryPaths.length || (mainImage ? 1 : 0),
            },
            store: {
              id: storeMatch?.[1] ? Number(storeMatch[1]) : undefined,
              name: storeMatch?.[2]
                ? decodeHtmlText(storeMatch[2])
                : 'سوبرماركت',
            },
            category: {
              id: 4,
              name: catMatch?.[1] ? decodeHtmlText(catMatch[1]) : 'سوبرماركت',
            },
            sourcePage: `${YEMENOFFERS_ORIGIN}/category/supermarket`,
          });
        }
        return parsed;
      };

      let storesList: {
        id?: number;
        name?: string;
        city?: { name?: string };
        active_offers_count?: number;
      }[] = [];

      const [storesRes, supermarketApiRes, supermarketHtmlRes, firstOffersRes] =
        await Promise.all([
          fetch(`${YEMENOFFERS_ORIGIN}/api/v1/stores?limit=100`, {
            headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(10000),
          }).catch(() => null),
          fetch(`${YEMENOFFERS_ORIGIN}/api/v1/offers?category_id=4&limit=100`, {
            headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(10000),
          }).catch(() => null),
          fetch(`${YEMENOFFERS_ORIGIN}/category/supermarket`, {
            headers: {
              Accept: 'text/html,application/xhtml+xml',
              'Accept-Language': 'ar,en;q=0.9',
              'User-Agent': 'Mozilla/5.0',
            },
            signal: AbortSignal.timeout(10000),
          }).catch(() => null),
          requestedCategory === 'supermarket'
            ? Promise.resolve(null)
            : fetch(`${YEMENOFFERS_ORIGIN}/api/v1/offers?limit=100&page=1`, {
                headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(10000),
              }).catch(() => null),
        ]);

      if (storesRes && storesRes.ok) {
        const storesJson = (await storesRes.json().catch(() => null)) as {
          data?: {
            id?: number;
            name?: string;
            city?: { name?: string };
            active_offers_count?: number;
          }[];
        } | null;
        if (Array.isArray(storesJson?.data)) {
          storesList = storesJson.data;
        }
      }

      const byOfferId = new Map<string, Record<string, unknown>>();
      const orderedKeys: string[] = [];

      const upsertOffer = (offer: Record<string, unknown>) => {
        const idKey = offer.id !== undefined ? String(offer.id).trim() : '';
        if (!idKey) return;
        if (!byOfferId.has(idKey)) {
          byOfferId.set(idKey, offer);
          orderedKeys.push(idKey);
          return;
        }
        const existing = byOfferId.get(idKey)!;
        const existingImgs = (existing.images as { additional?: unknown[] } | undefined)
          ?.additional?.length ?? 0;
        const nextImgs = (offer.images as { additional?: unknown[] } | undefined)
          ?.additional?.length ?? 0;
        byOfferId.set(idKey, {
          ...offer,
          ...existing,
          images: nextImgs > existingImgs ? offer.images : existing.images,
          expiry_date: existing.expiry_date || offer.expiry_date,
          days_left:
            typeof existing.days_left === 'number'
              ? existing.days_left
              : offer.days_left,
        });
      };

      let supermarketCount = 0;

      if (supermarketApiRes && supermarketApiRes.ok) {
        const smJson = (await supermarketApiRes.json().catch(() => null)) as {
          data?: Record<string, unknown>[];
        } | null;
        if (Array.isArray(smJson?.data)) {
          for (const offer of smJson.data) {
            upsertOffer(offer);
          }
        }
      }

      if (supermarketHtmlRes && supermarketHtmlRes.ok) {
        const html = await supermarketHtmlRes.text();
        const htmlOffers = parseCategoryHtml(html);
        for (const offer of htmlOffers) {
          upsertOffer(offer);
        }
      }

      supermarketCount = orderedKeys.length;

      if (firstOffersRes && firstOffersRes.ok) {
        const json = (await firstOffersRes.json().catch(() => null)) as {
          data?: Record<string, unknown>[];
          meta?: { total_pages?: number };
        } | null;
        if (Array.isArray(json?.data)) {
          for (const offer of json.data) {
            upsertOffer(offer);
          }
        }
        const totalPages = Math.min(10, Number(json?.meta?.total_pages ?? 1));
        for (let p = 2; p <= totalPages; p += 1) {
          const nextRes = await fetch(
            `${YEMENOFFERS_ORIGIN}/api/v1/offers?limit=100&page=${p}`,
            {
              headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
              signal: AbortSignal.timeout(10000),
            }
          ).catch(() => null);
          if (!nextRes || !nextRes.ok) break;
          const nextJson = (await nextRes.json().catch(() => null)) as {
            data?: Record<string, unknown>[];
          } | null;
          if (!Array.isArray(nextJson?.data) || nextJson.data.length === 0) break;
          for (const offer of nextJson.data) {
            upsertOffer(offer);
          }
        }
      }

      const items = orderedKeys.map((k) => byOfferId.get(k)!);

      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع دليل عروض الهايبرات أصنافاً حالياً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalFetched: items.length,
        supermarketCount,
        storesCount: storesList.length,
        stores: storesList,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم عروض الهايبرات (yemenoffers.online).',
      });
    }
  });

  app.post('/api/mandrain/fetch-catalog', async (_req: Request, res: Response) => {
    try {
      const seenIds = new Set<string>();
      const items: {
        id: string;
        title: string;
        price: number;
        unit: string;
        imageUrl: string;
        productUrl: string;
        categoryName: string;
      }[] = [];

      const parseMandrainPage = (html: string) => {
        const chunks = html.split('<div class="card product-card');
        for (let i = 1; i < chunks.length; i += 1) {
          const card = chunks[i];
          const prodId =
            card.match(/name="product_id"\s+value="(\d+)"/i)?.[1] ??
            card.match(/id="product-(\d+)"/i)?.[1] ??
            card.match(/mandrain\.com\/products\/(\d+)/i)?.[1];
          const productUrl =
            card.match(/href="(https:\/\/mandrain\.com\/products\/[^"]+)"/i)?.[1] ?? '';
          const id = prodId || productUrl;
          if (!id || seenIds.has(id)) continue;

          const titleRaw =
            card.match(/<h3[^>]*class="[^"]*card-title[^"]*"[^>]*>([\s\S]*?)<\/h3>/i)?.[1] ??
            card.match(/alt="([^"]+)"/i)?.[1] ??
            '';
          const title = titleRaw.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
          if (!title) continue;

          const imageUrl =
            card.match(/data-src="(https:\/\/mandrain\.com\/[^"]+)"/i)?.[1] ??
            card.match(/src="(https:\/\/mandrain\.com\/storage\/[^"]+)"/i)?.[1] ??
            '';

          const priceMatch = card.match(/([0-9,]+(?:\.\d+)?)\s*ريال/);
          const price = priceMatch ? Number(priceMatch[1].replace(/,/g, '')) || 0 : 0;

          const unit =
            card
              .match(/<span[^>]*class="[^"]*badge[^"]*"[^>]*>([\s\S]*?)<\/span>/i)?.[1]
              ?.replace(/<[^>]+>/g, '')
              .trim() ?? 'حبة';

          seenIds.add(id);
          items.push({
            id,
            title,
            price,
            unit,
            imageUrl,
            productUrl: productUrl || `${MANDRAIN_ORIGIN}/products`,
            categoryName: 'خضروات وفواكه ومقاضي',
          });
        }
      };

      const firstRes = await fetch(`${MANDRAIN_ORIGIN}/products?page=1`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(10000),
      });
      if (!firstRes.ok) {
        res.status(502).json({
          ok: false,
          message: 'تعذر الوصول إلى متجر سوبرماركت ماندرين (mandrain.com).',
        });
        return;
      }

      const firstHtml = await firstRes.text();
      parseMandrainPage(firstHtml);

      const pageNums = [...firstHtml.matchAll(/products\?page=(\d+)/g)].map((m) =>
        Number(m[1])
      );
      const maxPage = pageNums.length > 0 ? Math.min(20, Math.max(...pageNums)) : 1;

      if (maxPage > 1) {
        const restPages = Array.from({ length: maxPage - 1 }, (_, idx) => idx + 2);
        const batchSize = 5;
        for (let idx = 0; idx < restPages.length; idx += batchSize) {
          const batch = restPages.slice(idx, idx + batchSize);
          await Promise.all(
            batch.map(async (p) => {
              try {
                const r = await fetch(`${MANDRAIN_ORIGIN}/products?page=${p}`, {
                  headers: { 'User-Agent': 'Mozilla/5.0' },
                  signal: AbortSignal.timeout(9000),
                });
                if (r.ok) parseMandrainPage(await r.text());
              } catch {
                // Skip failed page
              }
            })
          );
        }
      }

      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع سوبرماركت ماندرين أصنافاً حالياً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalFetched: items.length,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم سوبرماركت ماندرين (mandrain.com).',
      });
    }
  });

  app.post('/api/azab/fetch-catalog', async (req: Request, res: Response) => {
    try {
      const body = (req.body ?? {}) as { maxPages?: number };
      const requestedMax =
        typeof body.maxPages === 'number' && Number.isFinite(body.maxPages)
          ? Math.max(1, Math.min(60, Math.floor(body.maxPages)))
          : 15;

      const seenIds = new Set<string>();
      const items: {
        id: string;
        title: string;
        price: number;
        originalPrice?: number;
        imageUrl: string;
        productUrl: string;
        categoryName: string;
      }[] = [];

      const parseAzabNum = (text: string): number => {
        const m = text.match(/([0-9,]+(?:\.\d+)?)/);
        if (!m) return 0;
        const val = Number(m[1].replace(/,/g, ''));
        return Number.isFinite(val) ? val : 0;
      };

      const parseAzabPage = (html: string) => {
        const chunks = html.split('<div class="single-product-wrap');
        for (let i = 1; i < chunks.length; i += 1) {
          const card = chunks[i];
          const prodId =
            card.match(/addToWishList\((\d+)\)/i)?.[1] ??
            card.match(/showAddToCartModal\((\d+)\)/i)?.[1];
          const linkAndTitle = card.match(
            /<h3>\s*<a[^>]+href="(https:\/\/azab-online\.com\/product\/[^"]+)"[^>]*>([\s\S]*?)<\/a>/i
          );
          const productUrl =
            linkAndTitle?.[1] ??
            card.match(/href="(https:\/\/azab-online\.com\/product\/[^"]+)"/i)?.[1] ??
            '';
          const id = prodId || productUrl;
          if (!id || seenIds.has(id)) continue;

          const title = (
            linkAndTitle?.[2] ??
            card.match(/alt="([^"]+)"/i)?.[1] ??
            ''
          )
            .replace(/<[^>]+>/g, '')
            .replace(/\s+/g, ' ')
            .trim();
          if (!title) continue;

          const imageUrl =
            card.match(/data-src="(https:\/\/azab-online\.com\/uploads\/[^"]+)"/i)?.[1] ??
            '';
          const newPriceText =
            card.match(/class="[^"]*new-price[^"]*"[^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? '';
          const oldPriceText =
            card.match(/class="[^"]*old-price[^"]*"[^>]*>([\s\S]*?)<\/span>/i)?.[1] ?? '';

          const price = parseAzabNum(newPriceText);
          const oldVal = parseAzabNum(oldPriceText);
          const originalPrice = oldVal > price ? oldVal : undefined;

          seenIds.add(id);
          items.push({
            id,
            title,
            price,
            originalPrice,
            imageUrl,
            productUrl: productUrl || `${AZAB_ORIGIN}/search`,
            categoryName: 'مستلزمات المنزل والمطبخ',
          });
        }
      };

      const firstRes = await fetch(`${AZAB_ORIGIN}/search?page=1`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(10000),
      });
      if (!firstRes.ok) {
        res.status(502).json({
          ok: false,
          message: 'تعذر الوصول إلى متجر العزب أونلاين (azab-online.com).',
        });
        return;
      }

      const firstHtml = await firstRes.text();
      parseAzabPage(firstHtml);

      const pageNums = [...firstHtml.matchAll(/page=(\d+)/g)].map((m) => Number(m[1]));
      const discoveredMax = pageNums.length > 0 ? Math.max(...pageNums) : 1;
      const targetPages = Math.min(requestedMax, discoveredMax);

      const batchSize = 5;
      for (let start = 2; start <= targetPages; start += batchSize) {
        const batch: number[] = [];
        for (let p = start; p < start + batchSize && p <= targetPages; p += 1) {
          batch.push(p);
        }
        await Promise.all(
          batch.map(async (p) => {
            try {
              const r = await fetch(`${AZAB_ORIGIN}/search?page=${p}`, {
                headers: { 'User-Agent': 'Mozilla/5.0' },
                signal: AbortSignal.timeout(9000),
              });
              if (r.ok) parseAzabPage(await r.text());
            } catch {
              // Skip failed page
            }
          })
        );
      }

      if (items.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'لم يرجع متجر العزب أونلاين أصنافاً حالياً.',
        });
        return;
      }

      res.json({
        ok: true,
        totalPagesAvailable: discoveredMax,
        totalFetched: items.length,
        items,
      });
    } catch {
      res.status(502).json({
        ok: false,
        message: 'تعذر الاتصال بخادم العزب أونلاين (azab-online.com).',
      });
    }
  });

  interface CachedOfferAnalysis {
    ok: true;
    analyzedPages: number;
    totalPages: number;
    totalItemsExtracted: number;
    matchedItemsCount: number;
    totalOfferPrice: number;
    totalPlatformPrice: number;
    totalSavingsAmount: number;
    pageSummaries: { pageNumber: number; pageTitle: string; itemsCount: number }[];
    items: {
      pageNumber: number;
      productName: string;
      size: string;
      offerPrice: number;
      platformPrice: number | null;
      platformProductName: string | null;
      previousPrice: number | null;
      savingsAmount: number;
      savingsPercent: number;
      note: string;
    }[];
  }

  const OFFER_CACHE_FILE = '/tmp/yemenoffers_pages_cache.json';
  const offerAnalysisCache = new Map<string, CachedOfferAnalysis>();
  try {
    if (fs.existsSync(OFFER_CACHE_FILE)) {
      const saved = JSON.parse(fs.readFileSync(OFFER_CACHE_FILE, 'utf8')) as Record<
        string,
        CachedOfferAnalysis
      >;
      for (const [k, v] of Object.entries(saved)) {
        if (v && Array.isArray(v.items) && v.items.length > 0) {
          offerAnalysisCache.set(k, v);
        }
      }
    }
  } catch {
    // Ignore corrupted cache file
  }

  const persistOfferCache = () => {
    try {
      const obj: Record<string, CachedOfferAnalysis> = {};
      for (const [k, v] of offerAnalysisCache.entries()) {
        obj[k] = v;
      }
      fs.writeFileSync(OFFER_CACHE_FILE, JSON.stringify(obj), 'utf8');
    } catch {
      // Ignore cache write failures
    }
  };

  app.post('/api/yemenoffers/analyze-offer', async (req: Request, res: Response) => {
    try {
      const offerId =
        typeof req.body?.offerId === 'string' ? req.body.offerId.trim() : '';
      const rawUrls = Array.isArray(req.body?.imageUrls)
        ? req.body.imageUrls
        : [];
      const forceRefresh = Boolean(req.body?.forceRefresh);

      const safeUrls = rawUrls
        .filter((u: unknown): u is string => typeof u === 'string')
        .map((u: string) => u.trim())
        .filter((u: string) => u.startsWith(`${YEMENOFFERS_ORIGIN}/uploads/`))
        .slice(0, 15);

      if (safeUrls.length === 0) {
        res.status(400).json({
          ok: false,
          message: 'لا توجد روابط صور صالحة من yemenoffers.online لتحليلها.',
        });
        return;
      }

      const cacheKey = `${offerId || 'offer'}::${safeUrls.join('|')}`;
      if (!forceRefresh && offerAnalysisCache.has(cacheKey)) {
        res.json(offerAnalysisCache.get(cacheKey));
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY?.trim() ?? '';
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          ok: false,
          message:
            'يرجى ضبط مفتاح GEMINI_API_KEY في لوحة Settings > Secrets لتحليل أسعار صور البروشورات واستخراج الأصناف المكتوبة.',
        });
        return;
      }

      const fetchedImages: {
        pageNumber: number;
        inlineData: { mimeType: string; data: string };
      }[] = [];

      const fetchedResults = await Promise.all(
        safeUrls.map(async (imgUrl: string, idx: number) => {
          const imgRes = await fetch(imgUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            signal: AbortSignal.timeout(12000),
          }).catch(() => null);
          if (!imgRes || !imgRes.ok) return null;
          const mimeType = imgRes.headers.get('content-type') || 'image/webp';
          const buf = Buffer.from(await imgRes.arrayBuffer());
          return {
            pageNumber: idx + 1,
            inlineData: {
              mimeType: mimeType.split(';')[0].trim(),
              data: buf.toString('base64'),
            },
          };
        })
      );

      for (const item of fetchedResults) {
        if (item) fetchedImages.push(item);
      }

      if (fetchedImages.length === 0) {
        res.status(502).json({
          ok: false,
          message: 'تعذر تحميل صور صفحات العرض من الخادم للتحليل.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const extractBatch = async (
        batch: typeof fetchedImages
      ): Promise<{
        pageSummaries: { pageNumber: number; pageTitle: string }[];
        items: {
          pageNumber?: number;
          productName?: string;
          size?: string;
          offerPrice?: number;
          previousPrice?: number;
          note?: string;
        }[];
      }> => {
        const pageListLabel = batch.map((b) => `صفحة ${b.pageNumber}`).join('، ');
        const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-4-hydrogen'];
        let primaryErr: unknown = null;

        for (const modelName of modelsToTry) {
          const delays = [1500, 3500];
          for (let attempt = 0; attempt <= delays.length; attempt += 1) {
            try {
              const parts: Array<
                | { text: string }
                | { inlineData: { mimeType: string; data: string } }
              > = [];
              for (const page of batch) {
                parts.push({ text: `--- صورة الصفحة رقم ${page.pageNumber} ---` });
                parts.push({ inlineData: page.inlineData });
              }
              parts.push({
                text:
                  `هذه صور صفحات من بروشور عروض هايبرماركت (${pageListLabel}).\n` +
                  `المطلوب إرجاع JSON دقيق يحتوي على:\n` +
                  `1) pageSummaries: لكل صفحة اكتب pageNumber الصحيح و pageTitle يلخص عنوان أو فئة الصفحة.\n` +
                  `2) items: استخرج جميع الأصناف والعروض المكتوبة الظاهرة في كل صورة بلا استثناء. إذا كان الصنف مسعّراً فاكتب اسمه الكامل بالعربية في productName والوزن/الحجم في size وسعر العرض رقماً في offerPrice والسعر السابق في previousPrice. وإذا كانت الصفحة عبارة عن عرض نسبة خصم (مثل خصم 50% على الجاكيتات أو سلة بسعر موحد أو عنوان ترويجي)، استخرج كل قسم أو صنف مكتوب فيها داخل items ولا تترك items فارغاً، وضع offerPrice = 0 إذا لم يوجد سعر رقمي واكتب نسبة الخصم أو التفاصيل في note.`,
              });

              const response = await ai.models.generateContent({
                model: modelName,
                contents: { parts },
                config: {
                  responseMimeType: 'application/json',
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      pageSummaries: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            pageNumber: { type: Type.INTEGER },
                            pageTitle: { type: Type.STRING },
                          },
                        },
                      },
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            pageNumber: { type: Type.INTEGER },
                            productName: { type: Type.STRING },
                            size: { type: Type.STRING },
                            offerPrice: { type: Type.NUMBER },
                            previousPrice: { type: Type.NUMBER },
                            note: { type: Type.STRING },
                          },
                        },
                      },
                    },
                  },
                },
              });

              const parsed = JSON.parse((response.text ?? '{}').trim()) as {
                pageSummaries?: { pageNumber?: number; pageTitle?: string }[];
                items?: {
                  pageNumber?: number;
                  productName?: string;
                  size?: string;
                  offerPrice?: number;
                  previousPrice?: number;
                  note?: string;
                }[];
              };

              const batchMinPage = batch[0].pageNumber;
              const batchMaxPage = batch[batch.length - 1].pageNumber;
              const validPageSet = new Set(batch.map((b) => b.pageNumber));

              const cleanSummaries = (parsed.pageSummaries ?? [])
                .filter(
                  (s) =>
                    typeof s.pageNumber === 'number' &&
                    validPageSet.has(s.pageNumber)
                )
                .map((s) => ({
                  pageNumber: Number(s.pageNumber),
                  pageTitle: String(s.pageTitle ?? '').trim() || `صفحة ${s.pageNumber}`,
                }));

              const cleanItems = (parsed.items ?? []).map((it) => {
                const rawPage = Number(it.pageNumber);
                const pageNumber = validPageSet.has(rawPage)
                  ? rawPage
                  : rawPage >= batchMinPage && rawPage <= batchMaxPage
                  ? rawPage
                  : batchMinPage;
                return {
                  ...it,
                  pageNumber,
                };
              });

              return {
                pageSummaries: cleanSummaries,
                items: cleanItems,
              };
            } catch (err) {
              if (!primaryErr) primaryErr = err;
              const msg = err instanceof Error ? err.message : String(err);
              if (msg.includes('GenerateRequestsPerDay') && modelName === 'gemini-4-hydrogen') {
                break;
              }
              const isTransient =
                msg.includes('503') ||
                msg.includes('429') ||
                msg.includes('UNAVAILABLE') ||
                msg.includes('RESOURCE_EXHAUSTED');
              if (!isTransient) break;
              if (attempt < delays.length) {
                await new Promise((r) => setTimeout(r, delays[attempt]));
              }
            }
          }
        }
        throw primaryErr instanceof Error
          ? primaryErr
          : new Error('تعذر تحليل صفحات البروشور مؤقتاً.');
      };

      // Process ALL pages in sequential batches of 5 pages to minimize API calls & avoid RPM limits
      const BATCH_SIZE = 5;
      const batches: (typeof fetchedImages)[] = [];
      for (let idx = 0; idx < fetchedImages.length; idx += BATCH_SIZE) {
        batches.push(fetchedImages.slice(idx, idx + BATCH_SIZE));
      }

      const allExtractedItems: {
        pageNumber: number;
        productName: string;
        size: string;
        offerPrice: number;
        previousPrice?: number;
        note: string;
      }[] = [];
      const summaryByPage = new Map<number, string>();
      let analyzedPagesCount = 0;
      let batchFailureMsg = '';

      for (let i = 0; i < batches.length; i += 1) {
        const batch = batches[i];
        try {
          const result = await extractBatch(batch);
          analyzedPagesCount += batch.length;
          for (const sum of result.pageSummaries) {
            if (!summaryByPage.has(sum.pageNumber)) {
              summaryByPage.set(sum.pageNumber, sum.pageTitle);
            }
          }
          for (const it of result.items) {
            const name = String(it.productName ?? '').trim();
            if (!name) continue;
            allExtractedItems.push({
              pageNumber: Number(it.pageNumber ?? batch[0].pageNumber),
              productName: name,
              size: String(it.size ?? '').trim(),
              offerPrice: Number.isFinite(Number(it.offerPrice))
                ? Math.max(0, Number(it.offerPrice))
                : 0,
              previousPrice:
                Number.isFinite(Number(it.previousPrice)) &&
                Number(it.previousPrice) > 0
                  ? Number(it.previousPrice)
                  : undefined,
              note: String(it.note ?? '').trim(),
            });
          }
          if (i + 1 < batches.length) {
            await new Promise((r) => setTimeout(r, 700));
          }
        } catch (err) {
          batchFailureMsg =
            err instanceof Error ? err.message : 'تعذر قراءة بعض الصفحات.';
        }
      }

      if (analyzedPagesCount === 0) {
        res.status(502).json({
          ok: false,
          message: batchFailureMsg || 'تعذر قراءة صفحات العرض بالذكاء الاصطناعي.',
        });
        return;
      }

      const normalizeAr = (s: string) =>
        s
          .toLowerCase()
          .replace(/[أإآ]/g, 'ا')
          .replace(/ة/g, 'ه')
          .replace(/ى/g, 'ي')
          .replace(/[^\u0600-\u06FFa-z0-9\s]/gi, ' ')
          .replace(/\s+/g, ' ')
          .trim();

      const catalogPath = path.resolve(
        __dirname,
        'public/assets/aistudio/sulimanplus_catalog.json'
      );
      const catalogRows = fs.existsSync(catalogPath)
        ? (JSON.parse(fs.readFileSync(catalogPath, 'utf8')) as {
            name?: string;
            price?: number;
            storeName?: string;
          }[])
        : [];

      const indexedCatalog = catalogRows
        .filter((r) => typeof r.price === 'number' && r.price > 0 && r.name)
        .map((r) => ({
          name: String(r.name),
          price: Number(r.price),
          storeName: String(r.storeName || 'سليمان بلس'),
          tokens: normalizeAr(String(r.name))
            .split(' ')
            .filter((w) => w.length >= 2),
        }));

      const comparisons = allExtractedItems
        .map((item) => {
          const itemTokens = normalizeAr(
            `${item.productName} ${item.size}`
          )
            .split(' ')
            .filter((w) => w.length >= 2);

          let bestMatch: (typeof indexedCatalog)[number] | null = null;
          let bestScore = 0;
          if (item.offerPrice > 0) {
            for (const cat of indexedCatalog) {
              let hits = 0;
              for (const tok of itemTokens) {
                if (cat.tokens.includes(tok)) hits += 1;
              }
              const score =
                itemTokens.length > 0 ? hits / Math.max(itemTokens.length, 2) : 0;
              if (hits >= 2 && score > bestScore) {
                bestScore = score;
                bestMatch = cat;
              }
            }
          }

          const offerPrice = item.offerPrice;
          const refPrice =
            offerPrice > 0
              ? bestMatch?.price ??
                (item.previousPrice && item.previousPrice > offerPrice
                  ? item.previousPrice
                  : 0)
              : 0;
          const savingsAmount =
            offerPrice > 0 && refPrice > offerPrice ? refPrice - offerPrice : 0;
          const savingsPercent =
            refPrice > 0 && savingsAmount > 0
              ? Math.round((savingsAmount / refPrice) * 100)
              : 0;

          return {
            pageNumber: item.pageNumber,
            productName: item.productName,
            size: item.size,
            offerPrice,
            platformPrice: bestMatch?.price ?? null,
            platformProductName: bestMatch?.name ?? null,
            previousPrice:
              item.previousPrice && item.previousPrice > offerPrice
                ? item.previousPrice
                : null,
            savingsAmount,
            savingsPercent,
            note: item.note,
          };
        })
        .sort((a, b) => a.pageNumber - b.pageNumber);

      const pageSummaries = fetchedImages.map((img) => {
        const count = comparisons.filter(
          (c) => c.pageNumber === img.pageNumber
        ).length;
        return {
          pageNumber: img.pageNumber,
          pageTitle:
            summaryByPage.get(img.pageNumber) || `صفحة ${img.pageNumber}`,
          itemsCount: count,
        };
      });

      const pricedComparisons = comparisons.filter((c) => c.offerPrice > 0);
      const totalOfferPrice = pricedComparisons.reduce(
        (s, c) => s + c.offerPrice,
        0
      );
      const totalPlatformPrice = pricedComparisons.reduce(
        (s, c) => s + (c.platformPrice ?? c.previousPrice ?? c.offerPrice),
        0
      );
      const totalSavingsAmount = Math.max(
        0,
        totalPlatformPrice - totalOfferPrice
      );

      const payload: CachedOfferAnalysis = {
        ok: true,
        analyzedPages: analyzedPagesCount,
        totalPages: safeUrls.length,
        totalItemsExtracted: comparisons.length,
        matchedItemsCount: comparisons.filter((c) => c.platformPrice !== null)
          .length,
        totalOfferPrice,
        totalPlatformPrice,
        totalSavingsAmount,
        pageSummaries,
        items: comparisons,
      };

      if (analyzedPagesCount === fetchedImages.length && comparisons.length > 0) {
        offerAnalysisCache.set(cacheKey, payload);
        persistOfferCache();
      }

      res.json(payload);
    } catch (err) {
      res.status(502).json({
        ok: false,
        message:
          err instanceof Error
            ? `تعذر تحليل البروشور: ${err.message}`
            : 'تعذر تحليل البروشور بالذكاء الاصطناعي.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
