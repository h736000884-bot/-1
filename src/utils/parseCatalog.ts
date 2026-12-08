import {
  OfferPageItem,
  OfferPageSummary,
  Product,
  ProductCategory,
  SvgMotif,
} from '../types';

export interface SulimanRawRow {
  id?: number | string;
  name?: string;
  description?: string;
  price?: number | string;
  originalPrice?: number | string;
  discount?: number | string;
  discount_type?: string;
  imageUrl?: string;
  image_full_url?: string;
  moduleId?: number;
  module_id?: number;
  moduleKey?: 'hyper' | 'mall' | 'mathaq';
  moduleName?: string;
  categoryId?: number;
  category_id?: number;
  categoryName?: string;
  store_category_name?: string;
  storeName?: string;
  store_name?: string;
  unit?: string;
  unit_type?: string;
  barcode?: string;
  slug?: string;
  // Legacy fallback fields
  title?: string;
  url?: string;
}

export interface TawfeerRawRow {
  id?: number | string;
  pageUrl?: string;
  title?: string;
  name?: string;
  name_ar?: string;
  price?: string | number;
  unit_price?: string | number;
  selling_price?: string | number;
  discount?: number | string;
  discount_type?: string;
  url?: string;
  productUrl?: string;
  slug?: string;
  imageUrl?: string;
  image_url?: string;
  thumbnail_full_url?: { path?: string } | string;
  images_full_url?: ({ path?: string } | string)[];
  thumbnail?: string;
  description?: string;
  details?: string;
  barcode?: string;
  code?: string;
  sku?: string;
  unit?: string;
  categoryName?: string;
  category_name?: string;
  category?: string | { name?: string; name_ar?: string };
}

const CATEGORY_META: Record<ProductCategory, { label: string; motif: SvgMotif }> = {
  chocolates: { label: 'شوكولاتة وكاكاو', motif: 'chocolate' },
  biscuits: { label: 'بسكويت وكيك', motif: 'biscuit' },
  chips: { label: 'بطاطس ومقرمشات', motif: 'chips' },
  nuts: { label: 'مكسرات ومجففات', motif: 'nuts' },
  candy: { label: 'حلويات وعلكة', motif: 'candy' },
  drinks: { label: 'مشروبات وعصائر', motif: 'sparkling-water' },
  pantry: { label: 'مقاضي المطبخ والطازج', motif: 'pasta' },
  care: { label: 'العناية الشخصية والمنزل', motif: 'detergent' },
  fashion: { label: 'أزياء وعطور وإكسسوارات', motif: 'honey' },
  electronics: { label: 'إلكترونيات والمنزل', motif: 'olive-oil' },
  food: { label: 'مطاعم ووجبات', motif: 'apples' },
};

function classifySulimanItem(row: SulimanRawRow, title: string): ProductCategory {
  const catName = (row.categoryName ?? '').trim();
  const modKey = row.moduleKey;

  if (modKey === 'mathaq') {
    if (/عصائر|مشروبات|كافيهات/.test(catName)) return 'drinks';
    if (/حلويات|ايسكريم/.test(catName)) return 'candy';
    return 'food';
  }

  if (modKey === 'mall') {
    if (/إلكترونيات|كهرباء|طاقة|سيارات|رياضة/.test(catName)) return 'electronics';
    if (/عناية|تجميل/.test(catName)) return 'care';
    if (/أزياء|ملابس|عطور|إكسسوارات|مجوهرات|أطفال|ألعاب|هدايا/.test(catName)) {
      return 'fashion';
    }
    if (/المنزل/.test(catName)) return 'electronics';
    return 'fashion';
  }

  // Hyper (grocery) classification
  if (
    /بطاطس|بطاطيس|شبس|شيبس|بفك|مقرمشات|فشار|تسالي|تاكيس|تورتيلا|ذرة|شيتوس|ليز|برينجلز|دوريتوس|طرزان/.test(
      title
    )
  ) {
    return 'chips';
  }
  if (
    /شوكولات|شوكلات|شكلات|شوكولا|شكليت|نوتيلا|كيندر|سنيكرز|فيريرو|جالاكسي|باونتي|تويكس|كيت كات|مارس|كريمة|كاكاو|شوكو|شوكي/.test(
      title
    )
  ) {
    return 'chocolates';
  }
  if (
    /بسكويت|ويفر|كيك|معمول|كعك|بيتفور|كوكيز|دايجستيف|داجستيف|كروسان|كرواسان|تارت|براونيز|بان كيك|وافل|دونات|كورن فلكس|رقائق|شوفان|جرانولا|شابورة|بقلاوة|فطائر/.test(
      title
    )
  ) {
    return 'biscuits';
  }
  if (
    /كاجو|فستق|لوز|زبيب|فول سوداني|بندق|جوز|قرع|زعق|حب |دوار الشمس|عباد الشمس|عبادالشمس|تين|تمر|مكسرات|سمسم|فصفص|قضامة|قظامه|مشمش|عين الجمل|مكاديميا|مكديميا|صنوبر|فواكه|فاكه|مجفف/.test(
      title
    )
  ) {
    return 'nuts';
  }

  if (/المشروبات|الكييف/.test(catName)) return 'drinks';
  if (/العناية|الأم والطفل/.test(catName)) return 'care';
  if (/مقاضي|الطازجة|المخبوزات|المجمدات/.test(catName)) return 'pantry';
  if (/الجعالة والتسالي/.test(catName)) return 'candy';

  if (
    /عصير|مشروب|مياه|ماء|شاي|قهوة|نسكافيه|كولا|بيبسي|سفن|ميرندا|حليب|لبن|نسكويك|كابتشينو/.test(
      title
    )
  ) {
    return 'drinks';
  }
  if (
    /شامبو|صابون|منظف|مسحوق|غسيل|معطر|معجون|فرشاة|حفاضات|كلوركس|تايد|أريال|ديتول|فوط|مناديل|سيروم|كريم|مزيل/.test(
      title
    )
  ) {
    return 'care';
  }
  if (
    /حلاوة|علك|علكة|لبان|مصاص|مارشميلو|مارشملو|توفي|جيلي|حلوى|كاندي/.test(
      title
    )
  ) {
    return 'candy';
  }
  if (/شاحن|بطارية|لمبة|خلاط|مكواة|سماعة|كابل|مصباح/.test(title)) {
    return 'electronics';
  }

  return 'pantry';
}

function extractUnit(title: string, explicitUnit?: string): string {
  if (explicitUnit && explicitUnit.trim()) return explicitUnit.trim();
  const weightMatch = title.match(
    /(\d+(?:\.\d+)?\s*(?:كجم|كيلو|جم|جرام|مل|لتر|قطعه|قطعة|قطع|حبة|حبه|حبات))/i
  );
  if (weightMatch) {
    return weightMatch[1].replace(/\s+/g, ' ').trim();
  }
  if (/كيلو|كجم/.test(title)) return 'بالوزن · 1 كجم';
  if (/كرتون|علبة|صندوق|شريط|درزن/.test(title)) return 'عبوة اقتصادية';
  return 'عبوة أصلية';
}

function isValidProductImage(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed.startsWith('http')) return false;
  if (trimmed.includes('placeholder-1-1.png')) return false;
  if (trimmed.endsWith('/def.png')) return false;
  if (trimmed.includes('/storage/category/')) return false;
  return true;
}

function extractBarcodeFromImageUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const match = url.match(/\/(\d{8,14})\.(?:jpg|jpeg|png|webp)(?:[?#].*)?$/i);
  return match ? match[1] : undefined;
}

export function parseCatalogRows(
  rows: SulimanRawRow[],
  startOrderOffset = 0
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = (row.name ?? row.title ?? '').trim();
    if (!title) continue;

    const basePrice =
      typeof row.price === 'number'
        ? row.price
        : Number(String(row.price ?? '').replace(/[^0-9.]/g, ''));

    if (!Number.isFinite(basePrice) || basePrice <= 0) continue;

    const rawModId = row.moduleId ?? row.module_id;
    const resolvedModuleKey: 'hyper' | 'mall' | 'mathaq' =
      row.moduleKey ??
      (rawModId === 2 ? 'mall' : rawModId === 6 ? 'mathaq' : 'hyper');
    const resolvedModuleName =
      row.moduleName ??
      (resolvedModuleKey === 'mall'
        ? 'مول'
        : resolvedModuleKey === 'mathaq'
        ? 'مذاق'
        : 'هايبر');

    const id = row.id !== undefined ? String(row.id) : `sp-${i + 1}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const rawDiscount =
      typeof row.discount === 'number'
        ? row.discount
        : Number(String(row.discount ?? '').replace(/[^0-9.]/g, ''));

    let numericPrice = basePrice;
    let originalPrice =
      row.originalPrice !== undefined && Number.isFinite(Number(row.originalPrice))
        ? Number(row.originalPrice)
        : undefined;

    if (
      originalPrice === undefined &&
      Number.isFinite(rawDiscount) &&
      rawDiscount > 0
    ) {
      if (row.discount_type === 'percent' && rawDiscount < 100) {
        originalPrice = basePrice;
        numericPrice = Math.max(1, Math.round(basePrice * (1 - rawDiscount / 100)));
      } else if (rawDiscount < basePrice) {
        originalPrice = basePrice;
        numericPrice = Math.max(1, Math.round(basePrice - rawDiscount));
      }
    }

    if (originalPrice !== undefined && originalPrice <= numericPrice) {
      originalPrice = undefined;
    }

    const resolvedCategoryName = (
      row.categoryName ??
      row.store_category_name ??
      ''
    ).trim();
    const resolvedStoreName = (row.storeName ?? row.store_name ?? '').trim();
    const resolvedUnit = (row.unit ?? row.unit_type ?? '').trim();

    const category = classifySulimanItem(
      {
        ...row,
        moduleKey: resolvedModuleKey,
        categoryName: resolvedCategoryName,
      },
      title
    );
    const meta = CATEGORY_META[category];
    const cleanImage = (row.imageUrl ?? row.image_full_url ?? '').trim();
    const hasRealImage =
      /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);
    const unit = extractUnit(title, resolvedUnit);

    const rawDesc = (row.description ?? '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const description =
      rawDesc && rawDesc !== '.'
        ? rawDesc
        : `${title}${resolvedStoreName ? ` من ${resolvedStoreName}` : ''}${
            resolvedCategoryName ? ` ضمن قسم ${resolvedCategoryName}` : ''
          } عبر تطبيق سليمان.`;

    const isDiscountedOrValue =
      Boolean(originalPrice) ||
      /(عرض|توفير|خصم|بوكس|كرتون|كيلو|كجم|حجم عائلي)/i.test(title);

    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - numericPrice) / originalPrice) * 100)
      : 0;

    const basePopularity =
      (hasRealImage ? 1000 : 100) +
      (rawDesc && rawDesc !== '.' ? 200 : 0) +
      (originalPrice ? 500 : 0) +
      (resolvedModuleKey === 'hyper'
        ? 150
        : resolvedModuleKey === 'mall'
        ? 100
        : 50) +
      Math.max(0, 120 - Math.floor(i / 25));

    const rawUrl = row.url?.trim() ?? '';
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : row.slug
      ? `https://sulimanplus.com/product/${encodeURIComponent(row.slug)}`
      : `https://sulimanplus.com/product?id=${encodeURIComponent(id)}`;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: resolvedCategoryName || meta.label,
      sourceSite: 'suliman',
      moduleKey: resolvedModuleKey,
      moduleName: resolvedModuleName,
      rawCategoryName: resolvedCategoryName || undefined,
      storeName: resolvedStoreName || 'سليمان بلس',
      unit,
      origin: resolvedStoreName
        ? `${resolvedStoreName} · ${resolvedModuleName}`
        : 'تطبيق سليمان · sulimanplus.com',
      price: numericPrice,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      barcode: row.barcode || extractBarcodeFromImageUrl(cleanImage) || undefined,
      svgMotif: meta.motif,
      description,
      highlights: [
        resolvedStoreName
          ? `المتجر: ${resolvedStoreName}`
          : 'من كتالوج تطبيق سليمان',
        resolvedModuleName && resolvedCategoryName
          ? `القسم: ${resolvedModuleName} · ${resolvedCategoryName}`
          : `التصنيف: ${meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من sulimanplus.com'
          : 'متاح للطلب والنسخ الفوري',
      ],
      isHistoricDeal: isDiscountedOrValue,
      dealTag:
        savingsPercent > 0
          ? `خصم ${savingsPercent}%`
          : isDiscountedOrValue
          ? 'عرض مميز'
          : undefined,
      inStock: true,
      popularity: basePopularity,
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

export interface SmsmRawRow {
  id?: number | string;
  title?: string;
  name?: string;
  price?: number | string;
  originalPrice?: number | string;
  discountBadge?: string;
  imageUrl?: string;
  productUrl?: string;
  categoryName?: string;
  inStock?: boolean;
}

export function parseSmsmCatalogRows(
  rows: SmsmRawRow[],
  startOrderOffset = 50000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.title ?? row.name ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `smsm-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const price =
      typeof row.price === 'number' && Number.isFinite(row.price)
        ? row.price
        : Number(String(row.price ?? '').replace(/[^0-9.]/g, '')) || 0;
    const rawOriginal =
      typeof row.originalPrice === 'number' && Number.isFinite(row.originalPrice)
        ? row.originalPrice
        : Number(String(row.originalPrice ?? '').replace(/[^0-9.]/g, ''));
    const originalPrice =
      Number.isFinite(rawOriginal) && rawOriginal > price ? rawOriginal : undefined;

    const categoryName = decodeBasicEntities(String(row.categoryName ?? '')).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName },
      title
    );
    const meta = CATEGORY_META[category];

    const cleanImage = String(row.imageUrl ?? '').trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);

    const rawUrl = String(row.productUrl ?? '').trim();
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : 'https://smsm.market/products';

    const unit = extractUnit(title);
    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;
    const dealTag =
      savingsPercent > 0
        ? `خصم ${savingsPercent}%`
        : row.discountBadge?.trim() || undefined;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'smsm',
      moduleKey: 'smsm',
      moduleName: 'سمسم ماركت',
      rawCategoryName: categoryName || 'متجر سمسم',
      storeName: 'متجر سمسم · smsm.market',
      unit,
      origin: 'متجر سمسم · smsm.market',
      price,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      svgMotif: meta.motif,
      description: `${title} — من متجر سمسم الإلكتروني (smsm.market)${
        categoryName ? ` · قسم ${categoryName}` : ''
      }.`,
      highlights: [
        'المتجر: متجر سمسم (smsm.market)',
        `التصنيف: ${categoryName || meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من smsm.market'
          : 'متاح للنسخ والتصدير الفوري',
      ],
      isHistoricDeal: Boolean(originalPrice || dealTag),
      dealTag,
      inStock: row.inStock !== false,
      popularity:
        (hasRealImage ? 930 : 120) +
        (price > 0 ? 200 : 0) +
        Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

export interface YemenfiyRawRow {
  id?: number | string;
  name?: string;
  description?: string;
  short_description?: string;
  sku?: string;
  permalink?: string;
  prices?: {
    price?: string | number;
    regular_price?: string | number;
    sale_price?: string | number;
  };
  images?: { src?: string }[];
  categories?: { name?: string }[];
}

export function parseYemenfiyCatalogRows(
  rows: YemenfiyRawRow[],
  startOrderOffset = 60000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.name ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `yf-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const price =
      Number(String(row.prices?.price ?? '').replace(/[^0-9.]/g, '')) || 0;
    const regularPrice = Number(
      String(row.prices?.regular_price ?? '').replace(/[^0-9.]/g, '')
    );
    const originalPrice =
      Number.isFinite(regularPrice) && regularPrice > price
        ? regularPrice
        : undefined;

    const categoryName = decodeBasicEntities(
      String(row.categories?.[0]?.name ?? '')
    ).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName },
      title
    );
    const meta = CATEGORY_META[category];

    const cleanImage = String(row.images?.[0]?.src ?? '').trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);
    const barcode = String(row.sku ?? '').trim() || undefined;

    const rawDesc = decodeBasicEntities(
      String(row.short_description || row.description || '')
    )
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const description =
      rawDesc && rawDesc !== '.'
        ? rawDesc
        : `${title} — من متجر يمنيفاي (yemenfiy.com)${
            categoryName ? ` · قسم ${categoryName}` : ''
          }.`;

    const rawUrl = String(row.permalink ?? '').trim();
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : 'https://yemenfiy.com/shop/';

    const unit = extractUnit(title);
    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'yemenfiy',
      moduleKey: 'yemenfiy',
      moduleName: 'يمنيفاي',
      rawCategoryName: categoryName || 'يمنيفاي',
      storeName: 'يمنيفاي · yemenfiy.com',
      unit,
      origin: 'يمنيفاي · yemenfiy.com',
      price,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      barcode,
      svgMotif: meta.motif,
      description,
      highlights: [
        'المتجر: يمنيفاي (yemenfiy.com)',
        `التصنيف: ${categoryName || meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من yemenfiy.com'
          : 'متاح للنسخ والتصدير الفوري',
      ],
      isHistoricDeal: Boolean(originalPrice),
      dealTag: savingsPercent > 0 ? `خصم ${savingsPercent}%` : undefined,
      inStock: true,
      popularity:
        (hasRealImage ? 940 : 120) +
        (price > 0 ? 200 : 0) +
        Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

export interface YemenOffersRawRow {
  id?: number | string;
  title?: string;
  description?: string;
  expiry_date?: string;
  days_left?: number;
  is_new?: boolean;
  is_urgent?: boolean;
  images?: {
    main?: string;
    additional?: string[];
    count?: number;
  };
  store?: {
    id?: number | string;
    name?: string;
  };
  category?: {
    id?: number | string;
    name?: string;
  };
}

function readCachedWrittenItemsMap(): Record<
  string,
  {
    items?: OfferPageItem[];
    pageSummaries?: OfferPageSummary[];
  }
> {
  try {
    const raw = localStorage.getItem('yemenoffers_written_items_v1');
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function parseYemenOffersCatalogRows(
  rows: YemenOffersRawRow[],
  startOrderOffset = 70000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];
  const cachedWrittenMap = readCachedWrittenItemsMap();

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.title ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `yo-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const storeLabel =
      decodeBasicEntities(String(row.store?.name ?? '')).trim() ||
      'عروض الهايبرات';
    const categoryName = decodeBasicEntities(
      String(row.category?.name ?? '')
    ).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName },
      `${title} ${categoryName}`
    );
    const meta = CATEGORY_META[category];

    const rawCandidates = [
      row.images?.main,
      ...(Array.isArray(row.images?.additional) ? row.images.additional : []),
    ];
    const galleryImages: string[] = [];
    const seenImgs = new Set<string>();
    for (const candidate of rawCandidates) {
      const cleaned = String(candidate ?? '').trim();
      if (
        cleaned &&
        /^https?:\/\//i.test(cleaned) &&
        isValidProductImage(cleaned) &&
        !seenImgs.has(cleaned)
      ) {
        seenImgs.add(cleaned);
        galleryImages.push(cleaned);
      }
    }

    const cleanImage = galleryImages[0] ?? '';
    const hasRealImage = Boolean(cleanImage);

    const expiryText = row.expiry_date
      ? ` · ساري حتى ${row.expiry_date}`
      : '';
    const daysText =
      typeof row.days_left === 'number' && row.days_left >= 0
        ? ` (متبقي ${row.days_left} يوم)`
        : '';
    const pagesText =
      galleryImages.length > 1 ? ` · ${galleryImages.length} صفحات عرض` : '';
    const isSupermarket = categoryName === 'سوبرماركت';
    const rawOfferDesc = decodeBasicEntities(
      String(row.description ?? '')
    ).trim();
    const cachedWritten = cachedWrittenMap[id];

    products.push({
      id,
      name: `${title} — ${storeLabel}`,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'yemenoffers',
      moduleKey: 'yemenoffers',
      moduleName: 'عروض الهايبرات · سوبرماركت',
      rawCategoryName: categoryName || storeLabel,
      storeName: `${storeLabel} · yemenoffers.online`,
      unit:
        galleryImages.length > 1
          ? `${galleryImages.length} صفحة عرض`
          : 'عرض ترويجي',
      origin: `${storeLabel} · صنعاء`,
      price: 0,
      image: hasRealImage ? cleanImage : undefined,
      galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
      offerPageItems: cachedWritten?.items,
      offerPageSummaries: cachedWritten?.pageSummaries,
      hasRealImage,
      svgMotif: meta.motif,
      description: rawOfferDesc
        ? `${rawOfferDesc}${expiryText}${daysText}${pagesText}`
        : `عرض ${title} من ${storeLabel}${expiryText}${daysText}${pagesText}.`,
      highlights: [
        `الهايبر: ${storeLabel}`,
        `القسم: ${categoryName || meta.label}`,
        row.expiry_date
          ? `تاريخ الانتهاء: ${row.expiry_date}`
          : 'عروض صنعاء الجارية',
        ...(galleryImages.length > 1
          ? [`كتالوج العرض: ${galleryImages.length} صور وصفحات`]
          : []),
      ],
      isHistoricDeal: true,
      dealTag: isSupermarket
        ? row.is_new
          ? 'سوبرماركت · جديد'
          : row.is_urgent
          ? 'سوبرماركت · عاجل'
          : 'عرض سوبرماركت'
        : row.is_new
        ? 'عرض جديد'
        : 'عرض هايبر',
      inStock: true,
      popularity: (isSupermarket ? 1150 : 950) + Math.max(0, 120 - i),
      sourceOrder: startOrderOffset + i,
      sourceUrl: `https://yemenoffers.online/offer/${encodeURIComponent(rawId)}`,
    });
  }

  return products;
}


const GENERIC_SHEET_NAMES = /^(sheet\d+|ورقة\d*|الورقة\d*|table\d*)$/i;

function normalizeHeaderKey(key: string): string {
  return key
    .replace(/^\uFEFF/, '')
    .trim()
    .toLowerCase()
    .replace(/[\s_().:/-]+/g, '');
}

export function mapSpreadsheetRowToTawfeerRow(
  record: Record<string, unknown>,
  sheetName?: string
): TawfeerRawRow {
  const entries = Object.entries(record).map(([k, v]) => ({
    norm: normalizeHeaderKey(k),
    val: String(v ?? '').trim(),
  }));

  const pick = (patterns: RegExp[]): string => {
    for (const pat of patterns) {
      const found = entries.find((e) => e.val !== '' && pat.test(e.norm));
      if (found) return found.val;
    }
    return '';
  };

  const title = pick([
    /^(الصنف|الاسم|اسمالصنف|اسمالمنتج|المنتج|title|name|product|productname|item|itemname)$/,
    /(الصنف|اسمالمنتج|title|name|product)/,
  ]);

  const description = pick([
    /^(الوصف|التفاصيل|وصفالمنتج|وصف|description|details|desc)$/,
    /(وصف|تفاصيل|description|details)/,
  ]);

  const price = pick([
    /^(السعر|السعرري|سعرالبيع|سعر|price|unitprice|saleprice|cost)$/,
    /(سعر|price)/,
  ]);

  const barcode = pick([
    /^(الباركود|باركود|رقمالباركود|الكود|رمزالباركود|barcode|code|ean|upc|sku)$/,
    /(باركود|barcode|ean|sku)/,
  ]);

  const imageUrl = pick([
    /^(رابطالصورة|رابطالصوره|الصورة|الصوره|صورة|imageurl|image|img|thumbnail|photo)$/,
    /(صورة|صوره|image|thumbnail|photo)/,
  ]);

  const url = pick([
    /^(رابطالمنتج|الرابط|رابط|producturl|url|link|href|pageurl)$/,
    /(رابطالمنتج|producturl|url|link)/,
  ]);

  const categoryFromCol = pick([
    /^(القسم|التصنيف|الفئة|الفئه|category|categoryname|section|department)$/,
    /(قسم|تصنيف|فئة|category|section)/,
  ]);

  const fallbackSheetCategory =
    sheetName && !GENERIC_SHEET_NAMES.test(sheetName.trim())
      ? sheetName.trim()
      : '';

  return {
    title,
    description: description || undefined,
    price,
    barcode: barcode || undefined,
    imageUrl: imageUrl || undefined,
    url: url || undefined,
    categoryName: categoryFromCol || fallbackSheetCategory || undefined,
  };
}

export function parseTawfeerCatalogRows(
  rows: TawfeerRawRow[],
  startOrderOffset = 10000,
  options?: { allowZeroPrice?: boolean }
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];
  const allowZeroPrice = options?.allowZeroPrice ?? false;

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = (row.title ?? row.name_ar ?? row.name ?? '').trim();
    if (!title) continue;

    const rawPriceValue = row.price ?? row.selling_price ?? row.unit_price ?? '';
    const cleanedPriceText = String(rawPriceValue).replace(/[^0-9.]/g, '');
    const baseNumericPrice =
      typeof rawPriceValue === 'number'
        ? rawPriceValue
        : cleanedPriceText !== ''
        ? Number(cleanedPriceText)
        : allowZeroPrice
        ? 0
        : NaN;

    if (
      !Number.isFinite(baseNumericPrice) ||
      (allowZeroPrice ? baseNumericPrice < 0 : baseNumericPrice <= 0)
    ) {
      continue;
    }

    const rawDiscount =
      typeof row.discount === 'number'
        ? row.discount
        : Number(String(row.discount ?? '').replace(/[^0-9.]/g, ''));
    let numericPrice = baseNumericPrice;
    let originalPrice: number | undefined;
    if (Number.isFinite(rawDiscount) && rawDiscount > 0 && baseNumericPrice > 0) {
      if (row.discount_type === 'percent' && rawDiscount < 100) {
        originalPrice = baseNumericPrice;
        numericPrice = Math.round(baseNumericPrice * (1 - rawDiscount / 100));
      } else if (rawDiscount < baseNumericPrice) {
        originalPrice = baseNumericPrice;
        numericPrice = Math.round(baseNumericPrice - rawDiscount);
      }
    }

    const rawUrl = (row.url ?? row.productUrl ?? '').trim();
    const slugFromUrl = rawUrl
      .split('/product/')[1]
      ?.replace(/[?#].*$/, '')
      .trim();
    const slug = slugFromUrl || (typeof row.slug === 'string' ? row.slug.trim() : '');
    const cleanBarcode =
      (typeof row.barcode === 'string' ? row.barcode.trim() : '') ||
      (typeof row.code === 'string' ? row.code.trim() : '') ||
      (typeof row.sku === 'string' ? row.sku.trim() : '') ||
      extractBarcodeFromImageUrl(row.imageUrl ?? row.image_url);
    const normalizedTitleKey = title
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48);

    const id = slug
      ? `tw-${slug}`
      : row.id !== undefined
      ? `tw-${row.id}`
      : `tw-${cleanBarcode || normalizedTitleKey || i + 1}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const catObj =
      row.category && typeof row.category === 'object' ? row.category : null;
    const rawCategoryLabel = (
      row.categoryName ??
      row.category_name ??
      (typeof row.category === 'string'
        ? row.category
        : catObj?.name_ar ?? catObj?.name) ??
      ''
    ).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName: rawCategoryLabel },
      title
    );
    const meta = CATEGORY_META[category];

    const thumbObjUrl =
      typeof row.thumbnail_full_url === 'string'
        ? row.thumbnail_full_url
        : row.thumbnail_full_url?.path;
    const firstFullImage =
      Array.isArray(row.images_full_url) && row.images_full_url.length > 0
        ? typeof row.images_full_url[0] === 'string'
          ? row.images_full_url[0]
          : row.images_full_url[0]?.path
        : '';
    const rawThumbnail = row.thumbnail
      ? `https://www.tawfeerhyper.com/storage/product/thumbnail/${row.thumbnail}`
      : '';
    const cleanImage = (
      row.imageUrl ??
      row.image_url ??
      thumbObjUrl ??
      firstFullImage ??
      rawThumbnail
    ).trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);
    const unit = extractUnit(
      title,
      typeof row.unit === 'string' ? row.unit.trim() : undefined
    );
    const barcode = cleanBarcode || extractBarcodeFromImageUrl(cleanImage);

    const rawDesc = (row.description ?? row.details ?? '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const description =
      rawDesc && rawDesc !== '.'
        ? rawDesc
        : `${title} — متوفر في متجر توفير هايبر (tawfeerhyper.com) ضمن قسم ${
            rawCategoryLabel || meta.label
          }.`;
    const isDiscountedOrValue =
      Boolean(originalPrice) ||
      /(عرض|توفير|خصم|بوكس|كرتون|كيلو|كجم|حجم عائلي)/i.test(title);

    const safeRawUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : '';
    const sourceUrl =
      safeRawUrl ||
      (slug
        ? `https://www.tawfeerhyper.com/product/${encodeURIComponent(slug)}`
        : 'https://www.tawfeerhyper.com');

    products.push({
      id,
      name: title,
      category,
      categoryLabel: rawCategoryLabel || meta.label,
      sourceSite: 'tawfeer',
      moduleKey: 'tawfeer',
      moduleName: 'توفير هايبر',
      rawCategoryName: rawCategoryLabel || 'توفير هايبر',
      storeName: 'توفير هايبر · tawfeerhyper.com',
      unit,
      origin: 'توفير هايبر · tawfeerhyper.com',
      price: numericPrice,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      barcode,
      svgMotif: meta.motif,
      description,
      highlights: [
        'المتجر: توفير هايبر (tawfeerhyper.com)',
        `التصنيف: ${rawCategoryLabel || meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من tawfeerhyper.com'
          : 'متاح للطلب والنسخ الفوري',
      ],
      isHistoricDeal: isDiscountedOrValue,
      dealTag: isDiscountedOrValue ? 'توفير هايبر' : undefined,
      inStock: true,
      popularity:
        (hasRealImage ? 900 : 100) +
        (barcode ? 150 : 0) +
        Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

function pickFirstString(
  obj: Record<string, unknown>,
  keys: string[]
): string {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'string' && val.trim() !== '') {
      return val.trim();
    }
  }
  return '';
}

function pickFirstNumber(
  obj: Record<string, unknown>,
  keys: string[]
): number | undefined {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const n = Number(val.replace(/[^0-9.]/g, ''));
      if (Number.isFinite(n)) return n;
    }
  }
  return undefined;
}

export function parseQeuCatalogRows(
  rows: Record<string, unknown>[],
  startOrderOffset = 20000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;

    const title = pickFirstString(row, [
      'name_ar',
      'title_ar',
      'nameAr',
      'titleAr',
      'name',
      'title',
      'product_name',
      'productName',
    ]);
    if (!title) continue;

    const price =
      pickFirstNumber(row, [
        'selling_price',
        'sellingPrice',
        'sale_price',
        'salePrice',
        'final_price',
        'finalPrice',
        'price',
        'unit_price',
        'unitPrice',
      ]) ?? 0;

    const rawOriginal = pickFirstNumber(row, [
      'original_price',
      'originalPrice',
      'compare_at_price',
      'compareAtPrice',
      'old_price',
      'oldPrice',
      'mrp',
    ]);
    const originalPrice =
      rawOriginal !== undefined && rawOriginal > price ? rawOriginal : undefined;

    const rawId =
      row.id ?? row.product_id ?? row.productId ?? row.slug ?? row.sku;
    const id =
      rawId !== undefined && String(rawId).trim() !== ''
        ? `qeu-${String(rawId).trim()}`
        : `qeu-${i + 1}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const catObj =
      row.category && typeof row.category === 'object'
        ? (row.category as Record<string, unknown>)
        : null;
    const categoryName =
      pickFirstString(row, [
        'category_name',
        'categoryName',
        'category_ar',
        'section',
      ]) || (catObj ? pickFirstString(catObj, ['name_ar', 'name', 'title']) : '');

    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName },
      title
    );
    const meta = CATEGORY_META[category];

    const imagesArr = Array.isArray(row.images) ? row.images : [];
    const firstArrayImg =
      imagesArr.length > 0
        ? typeof imagesArr[0] === 'string'
          ? imagesArr[0]
          : typeof (imagesArr[0] as Record<string, unknown> | undefined)?.url ===
            'string'
          ? String((imagesArr[0] as Record<string, unknown>).url)
          : ''
        : '';

    const rawImage =
      pickFirstString(row, [
        'image_url',
        'imageUrl',
        'thumbnail_url',
        'thumbnailUrl',
        'image',
        'thumbnail',
        'photo',
      ]) || firstArrayImg;
    const cleanImage = rawImage.trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);

    const barcode =
      pickFirstString(row, ['barcode', 'ean', 'upc', 'sku', 'code']) ||
      extractBarcodeFromImageUrl(cleanImage) ||
      undefined;

    const rawDesc = pickFirstString(row, [
      'description_ar',
      'descriptionAr',
      'description',
      'details',
      'summary',
    ])
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const description =
      rawDesc && rawDesc !== '.'
        ? rawDesc
        : `${title} — من كتالوج تطبيق كيو (qeu.app)${
            categoryName ? ` · قسم ${categoryName}` : ''
          }.`;

    const slug = pickFirstString(row, ['slug', 'handle']);
    const rawProductUrl = pickFirstString(row, ['product_url', 'productUrl', 'url']);
    const sourceUrl = /^https?:\/\//i.test(rawProductUrl)
      ? rawProductUrl
      : slug
      ? `https://qeu.app/product/${encodeURIComponent(slug)}`
      : 'https://qeu.app';

    const unit = extractUnit(
      title,
      pickFirstString(row, ['unit', 'unit_name', 'unitName', 'size'])
    );
    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'qeu',
      moduleKey: 'qeu',
      moduleName: 'كيو',
      rawCategoryName: categoryName || 'تطبيق كيو',
      storeName: 'تطبيق كيو · qeu.app',
      unit,
      origin: 'تطبيق كيو · qeu.app',
      price,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      barcode,
      svgMotif: meta.motif,
      description,
      highlights: [
        'المتجر: تطبيق كيو (qeu.app)',
        `التصنيف: ${categoryName || meta.label}`,
        hasRealImage ? 'رابط صورة مباشر من كيو' : 'متاح للنسخ والتصدير الفوري',
      ],
      isHistoricDeal: Boolean(originalPrice),
      dealTag: savingsPercent > 0 ? `خصم ${savingsPercent}%` : undefined,
      inStock: true,
      popularity:
        (hasRealImage ? 950 : 120) +
        (barcode ? 150 : 0) +
        Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

function decodeBasicEntities(input: string): string {
  return input
    .replace(/&#(\d+);/g, (_m, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&ldquo;|&rdquo;/g, '"')
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&ndash;/g, '-')
    .replace(/&nbsp;/g, ' ');
}

export interface TaibahRawRow {
  id?: number | string;
  title?: string;
  name?: string;
  description?: string;
  price?: number | string;
  originalPrice?: number | string;
  barcode?: string;
  sku?: string;
  imageUrl?: string;
  productUrl?: string;
  categoryName?: string;
}

export function parseTaibahCatalogRows(
  rows: TaibahRawRow[],
  startOrderOffset = 40000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.title ?? row.name ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `tb-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const price =
      typeof row.price === 'number' && Number.isFinite(row.price)
        ? row.price
        : Number(String(row.price ?? '').replace(/[^0-9.]/g, '')) || 0;
    const rawOriginal =
      typeof row.originalPrice === 'number' && Number.isFinite(row.originalPrice)
        ? row.originalPrice
        : Number(String(row.originalPrice ?? '').replace(/[^0-9.]/g, ''));
    const originalPrice =
      Number.isFinite(rawOriginal) && rawOriginal > price ? rawOriginal : undefined;

    const categoryName = decodeBasicEntities(String(row.categoryName ?? '')).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName },
      title
    );
    const meta = CATEGORY_META[category];

    const cleanImage = String(row.imageUrl ?? '').trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);
    const barcode =
      String(row.barcode ?? row.sku ?? '').trim() ||
      extractBarcodeFromImageUrl(cleanImage) ||
      undefined;

    const rawDesc = decodeBasicEntities(String(row.description ?? ''))
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const description =
      rawDesc && rawDesc !== '.'
        ? rawDesc
        : `${title} — من متجر طيبة هايبرماركت (taibah-hm.com)${
            categoryName ? ` · قسم ${categoryName}` : ''
          }.`;

    const rawUrl = String(row.productUrl ?? '').trim();
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://taibah-hm.com/?post_type=product&p=${encodeURIComponent(rawId)}`;

    const unit = extractUnit(title);
    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'taibah',
      moduleKey: 'taibah',
      moduleName: 'طيبة هايبر',
      rawCategoryName: categoryName || 'طيبة هايبرماركت',
      storeName: 'طيبة هايبرماركت · taibah-hm.com',
      unit,
      origin: 'طيبة هايبرماركت · taibah-hm.com',
      price,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      barcode,
      svgMotif: meta.motif,
      description,
      highlights: [
        'المتجر: طيبة هايبرماركت (taibah-hm.com)',
        `التصنيف: ${categoryName || meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من taibah-hm.com'
          : 'متاح للنسخ والتصدير الفوري',
      ],
      isHistoricDeal: Boolean(originalPrice),
      dealTag: savingsPercent > 0 ? `خصم ${savingsPercent}%` : undefined,
      inStock: true,
      popularity:
        (hasRealImage ? 920 : 120) +
        (price > 0 ? 200 : 0) +
        Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

export interface MandrainRawRow {
  id?: number | string;
  title?: string;
  price?: number | string;
  unit?: string;
  categoryName?: string;
  imageUrl?: string;
  productUrl?: string;
}

export function parseMandrainCatalogRows(
  rows: MandrainRawRow[],
  startOrderOffset = 80000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.title ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `mnd-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const price =
      typeof row.price === 'number' && Number.isFinite(row.price)
        ? row.price
        : Number(String(row.price ?? '').replace(/[^0-9.]/g, '')) || 0;

    const categoryName = decodeBasicEntities(String(row.categoryName ?? '')).trim();
    const category = classifySulimanItem(
      { moduleKey: 'hyper', categoryName: categoryName || 'خضروات وفواكه' },
      title
    );
    const meta = CATEGORY_META[category];

    const cleanImage = String(row.imageUrl ?? '').trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);

    const rawUrl = String(row.productUrl ?? '').trim();
    const sourceUrl = /^https?:\/\//i.test(rawUrl)
      ? rawUrl
      : `https://mandrain.com/products/${encodeURIComponent(rawId)}`;

    const unit = decodeBasicEntities(String(row.unit ?? '')).trim() || extractUnit(title);

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || 'خضروات وفواكه طازجة',
      sourceSite: 'mandrain',
      moduleKey: 'mandrain',
      moduleName: 'ماندرين',
      rawCategoryName: categoryName || 'سوبرماركت ماندرين',
      storeName: 'سوبرماركت ماندرين · mandrain.com',
      unit,
      origin: 'سوبرماركت ماندرين · صنعاء',
      price,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      svgMotif: meta.motif,
      description: `${title} (${unit}) — من سوبرماركت ماندرين في صنعاء (mandrain.com).`,
      highlights: [
        'المتجر: سوبرماركت ماندرين (mandrain.com)',
        `الوحدة: ${unit}`,
        hasRealImage
          ? 'رابط صورة مباشر من mandrain.com'
          : 'متاح للنسخ والتصدير الفوري',
      ],
      inStock: true,
      popularity: (hasRealImage ? 940 : 120) + Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}

export interface AzabRawRow {
  id?: number | string;
  title?: string;
  price?: number | string;
  originalPrice?: number | string;
  imageUrl?: string;
  productUrl?: string;
  categoryName?: string;
}

export function parseAzabCatalogRows(
  rows: AzabRawRow[],
  startOrderOffset = 90000
): Product[] {
  const seenIds = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row || typeof row !== 'object') continue;
    const title = decodeBasicEntities(String(row.title ?? '')).trim();
    if (!title) continue;

    const rawId = row.id !== undefined ? String(row.id).trim() : String(i + 1);
    const id = `azb-${rawId}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);

    const price =
      typeof row.price === 'number' && Number.isFinite(row.price)
        ? row.price
        : Number(String(row.price ?? '').replace(/[^0-9.]/g, '')) || 0;

    const rawOriginal =
      typeof row.originalPrice === 'number' && Number.isFinite(row.originalPrice)
        ? row.originalPrice
        : Number(String(row.originalPrice ?? '').replace(/[^0-9.]/g, ''));
    const originalPrice =
      Number.isFinite(rawOriginal) && rawOriginal > price ? rawOriginal : undefined;

    const categoryName = decodeBasicEntities(String(row.categoryName ?? '')).trim();
    const category = classifySulimanItem(
      { moduleKey: 'mall', categoryName: categoryName || 'مستلزمات المنزل والمطبخ' },
      title
    );
    const meta = CATEGORY_META[category];

    const cleanImage = String(row.imageUrl ?? '').trim();
    const hasRealImage = /^https?:\/\//i.test(cleanImage) && isValidProductImage(cleanImage);

    const rawUrl = String(row.productUrl ?? '').trim();
    const sourceUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : 'https://azab-online.com/search';

    const savingsPercent = originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

    products.push({
      id,
      name: title,
      category,
      categoryLabel: categoryName || meta.label,
      sourceSite: 'azab',
      moduleKey: 'azab',
      moduleName: 'العزب أونلاين',
      rawCategoryName: categoryName || 'العزب للتجارة',
      storeName: 'العزب أونلاين · azab-online.com',
      unit: extractUnit(title),
      origin: 'العزب للتجارة · صنعاء',
      price,
      originalPrice,
      image: hasRealImage ? cleanImage : undefined,
      hasRealImage,
      svgMotif: meta.motif,
      description: `${title} — من متجر العزب للتجارة أونلاين (azab-online.com).`,
      highlights: [
        'المتجر: العزب أونلاين (azab-online.com)',
        `القسم: ${categoryName || meta.label}`,
        hasRealImage
          ? 'رابط صورة مباشر من azab-online.com'
          : 'متاح للنسخ والتصدير الفوري',
      ],
      isHistoricDeal: Boolean(originalPrice),
      dealTag: savingsPercent > 0 ? `خصم ${savingsPercent}%` : undefined,
      inStock: true,
      popularity: (hasRealImage ? 910 : 120) + Math.max(0, 120 - Math.floor(i / 20)),
      sourceOrder: startOrderOffset + i,
      sourceUrl,
    });
  }

  return products;
}


