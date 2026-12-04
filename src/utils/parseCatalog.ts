import { Product, ProductCategory, SvgMotif } from '../types';

export interface RawCatalogRow {
  pageUrl?: string;
  title?: string;
  price?: string;
  url?: string;
  imageUrl?: string;
}

const CATEGORY_META: Record<ProductCategory, { label: string; motif: SvgMotif }> = {
  chocolates: { label: 'شوكولاتة وكاكاو', motif: 'chocolate' },
  biscuits: { label: 'بسكويت وكيك', motif: 'biscuit' },
  chips: { label: 'بطاطس ومقرمشات', motif: 'chips' },
  nuts: { label: 'مكسرات ومجففات', motif: 'nuts' },
  candy: { label: 'حلويات وعلكة', motif: 'candy' },
};

function classifyTitle(title: string): ProductCategory {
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
    /بسكويت|ويفر|كيك|معمول|كعك|بيتفور|كوكيز|دايجستيف|كروسان|كرواسان|تارت|براونيز|بان كيك|وافل|دونات|كورن فلكس|رقائق|شوفان|جرانولا|شابورة|بقلاوة|فطائر/.test(
      title
    )
  ) {
    return 'biscuits';
  }
  if (
    /كاجو|فستق|لوز|زبيب|فول سوداني|بندق|جوز|قرع|زعق|حب |دوار الشمس|عباد الشمس|عبادالشمس|تين|تمر|مكسرات|سمسم|فصفص|قضامة|قظامه|مشمش|عين الجمل|مكاديميا|مكديميا|صنوبر|فواكه|فاكه|مجفف|بيض الحمام|دخش/.test(
      title
    )
  ) {
    return 'nuts';
  }
  return 'candy';
}

function parsePrices(priceRaw: string): { price: number; originalPrice?: number } | null {
  const matches = [...priceRaw.matchAll(/YER\s*([\d,]+(?:\.\d+)?)/gi)];
  const numbers = matches
    .map((m) => Number(m[1].replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);

  if (numbers.length === 0) return null;

  if (numbers.length >= 2) {
    const high = Math.max(numbers[0], numbers[1]);
    const low = Math.min(numbers[0], numbers[1]);
    if (high > low) {
      return { price: low, originalPrice: high };
    }
  }

  return { price: numbers[0] };
}

function extractUnit(title: string): string {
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
  if (trimmed.includes('/storage/category/')) return false;
  return true;
}

function extractIdFromUrl(url: string, index: number): string {
  const slug = url.split('/product/')[1]?.split('?')[0]?.trim();
  if (slug) return slug;
  return `item-${index + 1}`;
}

function extractBarcodeFromImageUrl(imageUrl?: string): string | undefined {
  if (!imageUrl) return undefined;
  const match = imageUrl.match(/\/thumbnail\/(\d+)\./);
  return match ? match[1] : undefined;
}

export function parseCatalogRows(rows: RawCatalogRow[]): Product[] {
  const seenUrls = new Set<string>();
  const products: Product[] = [];

  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (!row.url || !row.url.includes('/product/')) continue;
    if (!row.title || !row.price) continue;

    const cleanUrl = row.url.trim();
    if (seenUrls.has(cleanUrl)) continue;

    const parsedPrice = parsePrices(row.price);
    if (!parsedPrice) continue;

    seenUrls.add(cleanUrl);

    const title = row.title.trim();
    const category = classifyTitle(title);
    const meta = CATEGORY_META[category];
    const hasRealImage = isValidProductImage(row.imageUrl);
    const barcode = hasRealImage
      ? extractBarcodeFromImageUrl(row.imageUrl)
      : undefined;
    const unit = extractUnit(title);

    const isBulkOrValuePack =
      Boolean(parsedPrice.originalPrice) ||
      /(كرتون|كيلو|كجم|شد|باكيت|علبة|صندوق|درزن|مشكل|حجم عائلي)/i.test(title);

    const id = extractIdFromUrl(cleanUrl, i);
    const savingsPercent = parsedPrice.originalPrice
      ? Math.round(
          ((parsedPrice.originalPrice - parsedPrice.price) / parsedPrice.originalPrice) * 100
        )
      : 0;

    // Prioritize items with verified product photography and discounted / bulk packs in default order
    const basePopularity =
      (hasRealImage ? 1000 : 100) +
      (parsedPrice.originalPrice ? 500 : 0) +
      (isBulkOrValuePack ? 120 : 0) +
      Math.max(0, 120 - Math.floor(i / 10));

    products.push({
      id,
      name: title,
      category,
      categoryLabel: meta.label,
      unit,
      origin: 'هايبر ون · مستورد ومحلي',
      price: parsedPrice.price,
      originalPrice: parsedPrice.originalPrice,
      image: hasRealImage ? row.imageUrl!.trim() : undefined,
      hasRealImage,
      barcode,
      svgMotif: meta.motif,
      description: `${title} ضمن تشكيلة ${meta.label} المتوفرة للتوصيل المجدول. يتم تجهيز الطلب وتغليفه بعناية لضمان وصوله بحالة ممتازة.`,
      highlights: [
        'سعر منافس مباشر من الكتالوج المعتمد',
        'تاريخ صلاحية جديد وتغليف محكم',
        'متاح ضمن التوصيل المجدول اليومي',
      ],
      isHistoricDeal: isBulkOrValuePack,
      dealTag:
        savingsPercent > 0
          ? `خصم ${savingsPercent}%`
          : isBulkOrValuePack
          ? 'عبوة توفير'
          : undefined,
      inStock: true,
      popularity: basePopularity,
      sourceOrder: i,
      sourceUrl: cleanUrl,
    });
  }

  return products;
}
