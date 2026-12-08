import {
  Bundle,
  DeliverySlot,
  OrderRecord,
  Product,
  Recipe,
  RecipeIngredient,
} from '../types';

export const CATALOG_DATA_URL = '/assets/aistudio/sulimanplus_catalog.json';
export const TAWFEER_CATALOG_DATA_URL =
  '/assets/aistudio/tawfeerhyper_pages_1_to_64_84e7b3fd.json';

export const HERO_IMAGE =
  '/src/assets/images/hero_grocery_crate_1796325306499.jpg';

export const SERVICE_NEIGHBORHOODS = [
  'صنعاء · حي حدة',
  'صنعاء · شارع الستين',
  'صنعاء · حي السبعين',
  'صنعاء · شارع الخمسين',
  'صنعاء · التحرير',
];

export const FREE_DELIVERY_THRESHOLD = 10000;
export const STANDARD_DELIVERY_FEE = 1000;

export const PROMO_CODES: Record<
  string,
  { type: 'percent' | 'fixed'; value: number; minSubtotal?: number; label: string }
> = {
  Q15: { type: 'percent', value: 15, label: 'خصم 15% من سليمان بلس' },
  HALA: {
    type: 'fixed',
    value: 1500,
    minSubtotal: 8000,
    label: 'خصم 1,500 ر.ي للطلبات فوق 8,000 ر.ي',
  },
};

export const DELIVERY_SLOTS: DeliverySlot[] = [
  {
    id: 'slot-today-pm',
    dayLabel: 'اليوم',
    timeWindow: '2:00 م – 4:00 م',
    availability: 'متاح · توصيل سريع',
  },
  {
    id: 'slot-today-eve',
    dayLabel: 'اليوم',
    timeWindow: '6:00 م – 8:00 م',
    availability: 'متاح',
  },
  {
    id: 'slot-today-night',
    dayLabel: 'اليوم',
    timeWindow: '9:00 م – 11:00 م',
    availability: 'مقاعد محدودة',
  },
  {
    id: 'slot-tomorrow-am',
    dayLabel: 'غداً',
    timeWindow: '9:00 ص – 11:00 ص',
    availability: 'متاح',
  },
];

export function buildDynamicBundles(products: Product[]): Bundle[] {
  const byCategory = (cat: Product['category']) =>
    products.filter((p) => p.category === cat && p.hasRealImage);

  const chocolates = byCategory('chocolates');
  const biscuits = byCategory('biscuits');
  const chips = byCategory('chips');
  const nuts = byCategory('nuts');
  const candy = byCategory('candy');
  const drinks = byCategory('drinks');

  const pick = (list: Product[], index: number, fallbackIndex: number) =>
    list[index] ?? products[fallbackIndex] ?? products[0];

  if (products.length === 0) return [];

  const choc1 = pick(chocolates, 0, 0);
  const choc2 = pick(chocolates, 1, 1);
  const bisc1 = pick(biscuits, 0, 2);
  const bisc2 = pick(biscuits, 1, 3);

  const chip1 = pick(chips, 0, 4);
  const chip2 = pick(chips, 1, 5);
  const drink1 = pick(drinks, 0, 6);
  const candy1 = pick(candy, 0, 7);

  const nut1 = pick(nuts, 0, 8);
  const nut2 = pick(nuts, 1, 9);
  const bisc3 = pick(biscuits, 2, 10);

  const familyItems = [
    { product: choc1, qty: 2 },
    { product: bisc1, qty: 2 },
    { product: choc2, qty: 1 },
    { product: bisc2, qty: 2 },
  ];

  const snackItems = [
    { product: chip1, qty: 4 },
    { product: chip2, qty: 4 },
    { product: drink1, qty: 2 },
    { product: candy1, qty: 2 },
  ];

  const hospitalityItems = [
    { product: nut1, qty: 1 },
    { product: nut2, qty: 2 },
    { product: bisc3, qty: 2 },
  ];

  const calcTotals = (entries: { product: Product; qty: number }[]) => {
    const raw = entries.reduce((sum, e) => sum + e.product.price * e.qty, 0);
    const discounted = Math.max(50, Math.round((raw * 0.85) / 10) * 10);
    return { raw, discounted };
  };

  const t1 = calcTotals(familyItems);
  const t2 = calcTotals(snackItems);
  const t3 = calcTotals(hospitalityItems);

  return [
    {
      id: 'bundle-family-snacks',
      title: 'بوكس الشوكولاتة والبسكويت العائلي',
      subtitle: 'تشكيلة مختارة من أشهر أصناف هايبر سليمان بلس',
      itemCount: familyItems.reduce((s, i) => s + i.qty, 0),
      itemsSummary: familyItems.map((i) => `${i.product.name} (×${i.qty})`),
      items: familyItems.map((i) => ({ product: i.product, quantity: i.qty })),
      price: t1.discounted,
      originalPrice: t1.raw,
      image: '/src/assets/images/bundle_family_box_1796325307680.jpg',
      productIds: familyItems.map((i) => ({
        productId: i.product.id,
        quantity: i.qty,
      })),
    },
    {
      id: 'bundle-movie-night',
      title: 'بوكس التسالي والمقرمشات للجمعات',
      subtitle: 'بطاطس ومقرمشات ومشروبات متنوعة تناسب سهرات العائلة',
      itemCount: snackItems.reduce((s, i) => s + i.qty, 0),
      itemsSummary: snackItems.map((i) => `${i.product.name} (×${i.qty})`),
      items: snackItems.map((i) => ({ product: i.product, quantity: i.qty })),
      price: t2.discounted,
      originalPrice: t2.raw,
      image: '/src/assets/images/cat_dairy_bakery_1796325306413.jpg',
      productIds: snackItems.map((i) => ({
        productId: i.product.id,
        quantity: i.qty,
      })),
    },
    {
      id: 'bundle-nuts-hospitality',
      title: 'بوكس المكسرات والضيافة الفاخر',
      subtitle: 'مكسرات وبسكويت ضيافة جاهز للتقديم مع القهوة والشاي',
      itemCount: hospitalityItems.reduce((s, i) => s + i.qty, 0),
      itemsSummary: hospitalityItems.map((i) => `${i.product.name} (×${i.qty})`),
      items: hospitalityItems.map((i) => ({
        product: i.product,
        quantity: i.qty,
      })),
      price: t3.discounted,
      originalPrice: t3.raw,
      image: '/src/assets/images/cat_coffee_drinks_1796325307266.jpg',
      productIds: hospitalityItems.map((i) => ({
        productId: i.product.id,
        quantity: i.qty,
      })),
    },
  ];
}

export function buildDynamicRecipes(products: Product[]): Recipe[] {
  if (products.length === 0) return [];

  const byCategory = (cat: Product['category']) =>
    products.filter((p) => p.category === cat && p.hasRealImage);

  const chocolates = byCategory('chocolates');
  const biscuits = byCategory('biscuits');
  const nuts = byCategory('nuts');
  const candy = byCategory('candy');
  const pantry = byCategory('pantry');

  const resolveByKeyword = (
    keyword: string,
    fallbackCategory: Product['category'],
    fallbackIndex: number
  ): Product => {
    const exact = products.find(
      (p) => p.hasRealImage && p.name.includes(keyword)
    );
    if (exact) return exact;
    const pool =
      fallbackCategory === 'chocolates'
        ? chocolates
        : fallbackCategory === 'biscuits'
        ? biscuits
        : fallbackCategory === 'nuts'
        ? nuts
        : fallbackCategory === 'pantry'
        ? pantry
        : candy;
    return pool[fallbackIndex] ?? products[fallbackIndex] ?? products[0];
  };

  const buildIngredients = (
    specs: {
      keyword: string;
      qty: number;
      roleNote: string;
      fallbackCat: Product['category'];
      fallbackIdx: number;
    }[]
  ): RecipeIngredient[] =>
    specs.map((spec) => {
      const product = resolveByKeyword(
        spec.keyword,
        spec.fallbackCat,
        spec.fallbackIdx
      );
      return {
        productId: product.id,
        quantity: spec.qty,
        roleNote: spec.roleNote,
        product,
      };
    });

  const makeTotals = (ingredients: RecipeIngredient[]) => {
    const totalPrice = ingredients.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );
    const totalOriginalRaw = ingredients.reduce(
      (sum, item) =>
        sum + (item.product.originalPrice ?? item.product.price) * item.quantity,
      0
    );
    return {
      totalPrice,
      totalOriginalPrice:
        totalOriginalRaw > totalPrice ? totalOriginalRaw : undefined,
    };
  };

  const cheesecakeIngredients = buildIngredients([
    {
      keyword: 'دايجستيف',
      qty: 1,
      roleNote: 'للقاعدة المقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 0,
    },
    {
      keyword: 'نوتيلا',
      qty: 1,
      roleNote: 'للحشوة والتغليف',
      fallbackCat: 'chocolates',
      fallbackIdx: 0,
    },
    {
      keyword: 'حليب',
      qty: 1,
      roleNote: 'للقوام الكريمي المتماسك',
      fallbackCat: 'pantry',
      fallbackIdx: 0,
    },
    {
      keyword: 'لوز',
      qty: 1,
      roleNote: 'لوز محمص للتزيين',
      fallbackCat: 'nuts',
      fallbackIdx: 0,
    },
  ]);

  const kunafaIngredients = buildIngredients([
    {
      keyword: 'فستق',
      qty: 1,
      roleNote: 'تزيين الفستق الحلبي',
      fallbackCat: 'nuts',
      fallbackIdx: 1,
    },
    {
      keyword: 'شوكولات',
      qty: 2,
      roleNote: 'صوص الشوكولاتة والدهن',
      fallbackCat: 'chocolates',
      fallbackIdx: 1,
    },
    {
      keyword: 'كوكيز',
      qty: 2,
      roleNote: 'طبقة كوكيز مقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 1,
    },
    {
      keyword: 'ويفر',
      qty: 1,
      roleNote: 'قاعدة الويفر والبسكويت',
      fallbackCat: 'biscuits',
      fallbackIdx: 2,
    },
  ]);

  const rockyRoadIngredients = buildIngredients([
    {
      keyword: 'مارشميلو',
      qty: 1,
      roleNote: 'مارشميلو طري للتقطيع',
      fallbackCat: 'candy',
      fallbackIdx: 0,
    },
    {
      keyword: 'بسكويت',
      qty: 2,
      roleNote: 'قطع بسكويت مقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 3,
    },
    {
      keyword: 'كيندر',
      qty: 2,
      roleNote: 'تذويب الشوكولاتة بالحليب',
      fallbackCat: 'chocolates',
      fallbackIdx: 0,
    },
    {
      keyword: 'بندق',
      qty: 1,
      roleNote: 'مكسرات محمصة مجروشة',
      fallbackCat: 'nuts',
      fallbackIdx: 2,
    },
  ]);

  const granolaIngredients = buildIngredients([
    {
      keyword: 'كورن',
      qty: 1,
      roleNote: 'رقائق الذرة المقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 4,
    },
    {
      keyword: 'شوفان',
      qty: 1,
      roleNote: 'شوفان محمص مجروش',
      fallbackCat: 'biscuits',
      fallbackIdx: 5,
    },
    {
      keyword: 'زبيب',
      qty: 1,
      roleNote: 'زبيب للحلاوة الطبيعية',
      fallbackCat: 'nuts',
      fallbackIdx: 2,
    },
    {
      keyword: 'كاجو',
      qty: 1,
      roleNote: 'كاجو محمص غني',
      fallbackCat: 'nuts',
      fallbackIdx: 3,
    },
  ]);

  return [
    {
      id: 'recipe-nutella-cheesecake',
      title: 'تشيز كيك الشوكولاتة والدايجستيف البارد',
      category: 'حلويات باردة',
      prepTime: '20 دقيقة',
      servings: 6,
      subtitle: 'حلى عائلي فاخر بدون فرن بقاعدة دايجستيف مقرمشة وطبقة كاكاو غنية',
      image: '/src/assets/images/recipe_nutella_cheesecake_1796328171489.jpg',
      steps: [
        'اطحن بسكويت الدايجستيف جيداً ورصه في قاع قالب التشيز كيك بالتساوي.',
        'امزج كريمة الشوكولاتة مع الحليب حتى يصبح القوام كريمياً ناعماً.',
        'اسكب الخليط فوق القاعدة وأدخله الثلاجة ساعتين، ثم زينه باللوز المحمص.',
      ],
      ingredients: cheesecakeIngredients,
      ...makeTotals(cheesecakeIngredients),
    },
    {
      id: 'recipe-kunafa-pistachio',
      title: 'حلى الكوكيز المقرمش بالفستق والشوكولاتة',
      category: 'حلويات شرقية',
      prepTime: '25 دقيقة',
      servings: 6,
      subtitle: 'مربعات ضيافة بنكهة الفستق الحلبي المغطاة بالشوكولاتة والويفر',
      image: '/src/assets/images/recipe_kunafa_chocolate_1796328171637.jpg',
      steps: [
        'رتب الويفر مع الكوكيز كطبقة سفلية متماسكة في صينية التقديم.',
        'ذوّب الشوكولاتة ووزعها فوق البسكويت مع رشة الفستق.',
        'برد الصينية 45 دقيقة ثم قطعها إلى مربعات أنيقة للتقديم.',
      ],
      ingredients: kunafaIngredients,
      ...makeTotals(kunafaIngredients),
    },
    {
      id: 'recipe-rocky-road',
      title: 'روكي رود المارشميلو والبسكويت والمكسرات',
      category: 'ضيافة سريعة',
      prepTime: '15 دقيقة',
      servings: 8,
      subtitle: 'قطع شوكولاتة منزلية سريعة مليئة بالمارشميلو الطري والبسكويت',
      image: '/src/assets/images/recipe_rocky_road_1796328172149.jpg',
      steps: [
        'ذوّب شوكولاتة الحليب على حمام مائي هادئ حتى تصبح لامعة وسائلة تماماً.',
        'اكسر البسكويت والمكسرات إلى قطع متوسطة واخلطها مع المارشميلو.',
        'اسكب الشوكولاتة المذابة فوق المزيج وافرده على ورق زبدة حتى يتماسك ثم قطعه مربعات.',
      ],
      ingredients: rockyRoadIngredients,
      ...makeTotals(rockyRoadIngredients),
    },
    {
      id: 'recipe-granola-nuts',
      title: 'خلطة الجرانولا المقرمشة بالمكسرات والزبيب',
      category: 'فطور وسناك صحي',
      prepTime: '20 دقيقة',
      servings: 6,
      subtitle: 'خلطة فطور مشبعة ومقرمشة من رقائق الذرة والشوفان مع الكاجو والزبيب',
      image: '/src/assets/images/recipe_granola_nuts_1796328172444.jpg',
      steps: [
        'اخلط رقائق الذرة والشوفان مع الكاجو المحمص.',
        'حمص الخليط في مقلاة جافة لـ 5 دقائق لتعزيز القرمشة والنكهة الدافئة.',
        'اتركه يبرد ثم أضف الزبيب واحفظه في برطمان زجاجي للتقديم مع الحليب.',
      ],
      ingredients: granolaIngredients,
      ...makeTotals(granolaIngredients),
    },
  ];
}

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'SP-4821',
    createdAt: 'اليوم · 11:20 ص',
    customerName: 'فهد الحمادي',
    phone: '771234567',
    neighborhood: 'صنعاء · حي حدة',
    street: 'شارع صفر، مبنى 14',
    deliverySlot: 'اليوم · 2:00 م – 4:00 م',
    paymentMethod: 'kuraimi',
    statusStep: 2,
    subtotal: 2440,
    discount: 0,
    deliveryFee: 1000,
    total: 3440,
    items: [
      {
        key: '14770::default',
        productId: '14770',
        name: 'بسكويت بريتانيا دايجستيف دايت 350 جرام',
        unit: '350 جرام',
        price: 980,
        quantity: 1,
        image:
          'https://sulimanplus.com/storage/product/2026-12-04-6b122dc9c314b.webp',
        svgMotif: 'biscuit',
      },
      {
        key: '14769::default',
        productId: '14769',
        name: 'بريتانيا بسكويت داجستيف 400 جم',
        unit: '400 جم',
        price: 900,
        quantity: 1,
        image:
          'https://sulimanplus.com/storage/product/2026-12-04-6b122dc6ecd00.webp',
        svgMotif: 'biscuit',
      },
      {
        key: '14549::default',
        productId: '14549',
        name: 'بريتانيا ويفر بالفراولة 75 جم',
        unit: '75 جم',
        price: 280,
        quantity: 2,
        image:
          'https://sulimanplus.com/storage/product/2026-12-04-6b12103d22595.webp',
        svgMotif: 'biscuit',
      },
    ],
  },
];

export const TESTIMONIALS = [
  {
    name: 'أروى الإرياني',
    location: 'حي حدة · صنعاء',
    quote:
      'نسخ وتصدير بيانات الأصناف من تطبيق سليمان بالوصف والسعر ورابط الصورة وفّر علينا أياماً من الإدخال اليدوي.',
  },
  {
    name: 'طارق باوزير',
    location: 'شارع الخمسين · صنعاء',
    quote:
      'البحث السريع وسط أكثر من 8,000 صنف من أقسام هايبر ومول ومذاق جعل الوصول لأي منتج ورابط صورته يتم في ثوانٍ.',
  },
  {
    name: 'سلمى المقطري',
    location: 'التحرير · صنعاء',
    quote:
      'ملف Excel CSV جاهز باللغة العربية مع الروابط المباشرة للصور والأسعار الدقيقة بالريال اليمني.',
  },
];
