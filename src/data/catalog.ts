import {
  Bundle,
  DeliverySlot,
  OrderRecord,
  Product,
  Recipe,
  RecipeIngredient,
} from '../types';

export const CATALOG_DATA_URL =
  '/assets/aistudio/tawfeerhyper_pages_1_to_64_84e7b3fd.json';

export const HERO_IMAGE =
  '/src/assets/images/hero_grocery_crate_1796325306499.jpg';

export const SERVICE_NEIGHBORHOODS = [
  'صنعاء · حي حدة',
  'صنعاء · شارع الستين',
  'صنعاء · حي السبعين',
  'صنعاء · التحرير',
  'عدن · المنصورة',
  'عدن · خور مكسر',
  'عدن · كريتر',
  'تعز · شارع جمال',
  'المكلا · فوة',
  'إب · الدائري',
];

export const FREE_DELIVERY_THRESHOLD = 10000;
export const STANDARD_DELIVERY_FEE = 1000;

export const PROMO_CODES: Record<
  string,
  { type: 'percent' | 'fixed'; value: number; minSubtotal?: number; label: string }
> = {
  Q15: { type: 'percent', value: 15, label: 'خصم 15% من هايبر ون' },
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

  const pick = (list: Product[], index: number, fallbackIndex: number) =>
    list[index] ?? products[fallbackIndex] ?? products[0];

  if (products.length === 0) return [];

  const choc1 = pick(chocolates, 0, 0);
  const choc2 = pick(chocolates, 1, 1);
  const bisc1 = pick(biscuits, 0, 2);
  const bisc2 = pick(biscuits, 1, 3);

  const chip1 = pick(chips, 0, 4);
  const chip2 = pick(chips, 1, 5);
  const chip3 = pick(chips, 2, 6);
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
    { product: chip3, qty: 2 },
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
      subtitle: 'تشكيلة مختارة من أشهر أنواع الشوكولاتة والبسكويت للبيت',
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
      subtitle: 'بطاطس ومقرمشات متنوعة مع حلويات تناسب سهرات العائلة',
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
      subtitle: 'مكسرات محمصة وبسكويت ضيافة جاهز للتقديم مع القهوة والشاي',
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

  const byId = new Map(products.map((p) => [p.id, p]));
  const byCategory = (cat: Product['category']) =>
    products.filter((p) => p.category === cat && p.hasRealImage);

  const chocolates = byCategory('chocolates');
  const biscuits = byCategory('biscuits');
  const nuts = byCategory('nuts');
  const candy = byCategory('candy');

  const resolveProduct = (
    preferredId: string,
    fallbackCategory: Product['category'],
    fallbackIndex: number
  ): Product => {
    const exact = byId.get(preferredId);
    if (exact) return exact;
    const pool =
      fallbackCategory === 'chocolates'
        ? chocolates
        : fallbackCategory === 'biscuits'
        ? biscuits
        : fallbackCategory === 'nuts'
        ? nuts
        : candy;
    return pool[fallbackIndex] ?? products[fallbackIndex] ?? products[0];
  };

  const buildIngredients = (
    specs: {
      id: string;
      qty: number;
      roleNote: string;
      fallbackCat: Product['category'];
      fallbackIdx: number;
    }[]
  ): RecipeIngredient[] =>
    specs.map((spec) => {
      const product = resolveProduct(
        spec.id,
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
      id: 'bskwyt-mkfytyz-dyjstyf-wrjnl-400jm-25-mjn',
      qty: 1,
      roleNote: 'للقاعدة المقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 0,
    },
    {
      id: 'shwkwlt-syl-nwtyl-blbndq-400jm',
      qty: 1,
      roleNote: 'للحشوة والتغليف',
      fallbackCat: 'chocolates',
      fallbackIdx: 0,
    },
    {
      id: 'jyltyn-mlwdy-sfy-bdwn-lwn-w-nkh-50-jm',
      qty: 1,
      roleNote: 'لتماسك الطبقة الباردة',
      fallbackCat: 'candy',
      fallbackIdx: 0,
    },
    {
      id: 'lwz-strly-rqm-1',
      qty: 1,
      roleNote: 'لوز محمص للتزيين',
      fallbackCat: 'nuts',
      fallbackIdx: 0,
    },
  ]);

  const kunafaIngredients = buildIngredients([
    {
      id: 'shwkwlt-swyt-mwn-mhshw-blknf-m-krym-lfstq-125-jm',
      qty: 2,
      roleNote: 'حشوة الكنافة والفستق',
      fallbackCat: 'chocolates',
      fallbackIdx: 1,
    },
    {
      id: 'krym-lshwklt-twdy-zbd-lkkw-m-lbndq-1-kjm',
      qty: 1,
      roleNote: 'صوص الشوكولاتة والدهن',
      fallbackCat: 'chocolates',
      fallbackIdx: 2,
    },
    {
      id: 'bskwyt-brytny-kwkyz-fstq-wlwz-81-jm',
      qty: 2,
      roleNote: 'طبقة كوكيز الفستق واللوز',
      fallbackCat: 'biscuits',
      fallbackIdx: 1,
    },
    {
      id: 'bskwyt-mry-syl-170jm-twyl',
      qty: 1,
      roleNote: 'قاعدة البسكويت الناعم',
      fallbackCat: 'biscuits',
      fallbackIdx: 2,
    },
  ]);

  const rockyRoadIngredients = buildIngredients([
    {
      id: 'hlw-mrshmlw-mjykl-myny-wyt-bnkh-lfnyly-150-jm',
      qty: 1,
      roleNote: 'مارشميلو ميني أبيض',
      fallbackCat: 'candy',
      fallbackIdx: 1,
    },
    {
      id: 'bskwyt-whw-bwy-wryw-38jm',
      qty: 3,
      roleNote: 'قطع كوكيز داكنة مقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 3,
    },
    {
      id: 'shwkwlt-kyndr-bw-wld-blhlyb-50jm',
      qty: 2,
      roleNote: 'تذويب الشوكولاتة بالحليب',
      fallbackCat: 'chocolates',
      fallbackIdx: 0,
    },
    {
      id: 'jwz-yn-ljml',
      qty: 1,
      roleNote: 'جوز عين الجمل المجروش',
      fallbackCat: 'nuts',
      fallbackIdx: 1,
    },
  ]);

  const granolaIngredients = buildIngredients([
    {
      id: 'rqyq-ldhr-kwrn-flks-rwyl-rm-375-jrm',
      qty: 1,
      roleNote: 'رقائق الذرة المقرمشة',
      fallbackCat: 'biscuits',
      fallbackIdx: 4,
    },
    {
      id: 'bskwyt-dymh-blshwfn-250-jm',
      qty: 2,
      roleNote: 'شوفان محمص مجروش',
      fallbackCat: 'biscuits',
      fallbackIdx: 5,
    },
    {
      id: 'zbyb-bldy-rqm-1',
      qty: 1,
      roleNote: 'زبيب بلدي للحلاوة الطبيعية',
      fallbackCat: 'nuts',
      fallbackIdx: 2,
    },
    {
      id: 'kjw-hbh-kbyr-mhms',
      qty: 1,
      roleNote: 'كاجو محمص غني',
      fallbackCat: 'nuts',
      fallbackIdx: 3,
    },
  ]);

  return [
    {
      id: 'recipe-nutella-cheesecake',
      title: 'تشيز كيك النوتيلا والدايجستيف البارد',
      category: 'حلويات باردة',
      prepTime: '20 دقيقة',
      servings: 6,
      subtitle: 'حلى عائلي فاخر بدون فرن بقاعدة دايجستيف مقرمشة وطبقة نوتيلا غنية',
      image: '/src/assets/images/recipe_nutella_cheesecake_1796328171489.jpg',
      steps: [
        'اطحن بسكويت الدايجستيف جيداً ورصه في قاع قالب التشيز كيك بالتساوي.',
        'أذب الجيلاتين في ربع كوب ماء دافئ وامزجه مع النوتيلا حتى يصبح القوام كريمياً ناعماً.',
        'اسكب الخليط فوق القاعدة وأدخله الثلاجة ساعتين، ثم زينه بشرائح اللوز المحمص.',
      ],
      ingredients: cheesecakeIngredients,
      ...makeTotals(cheesecakeIngredients),
    },
    {
      id: 'recipe-kunafa-pistachio',
      title: 'حلى الكنافة المقرمشة بالفستق والشوكولاتة',
      category: 'حلويات شرقية',
      prepTime: '25 دقيقة',
      servings: 6,
      subtitle: 'مربعات ضيافة بنكهة الكنافة والفستق الحلبي المغطاة بكريمة الشوكولاتة',
      image: '/src/assets/images/recipe_kunafa_chocolate_1796328171637.jpg',
      steps: [
        'رتب بسكويت ماري مع كوكيز الفستق واللوز كطبقة سفلية متماسكة في صينية التقديم.',
        'ذوّب ألواح الكنافة بالفستق مع طبقة من كريمة الشوكولاتة ووزعها فوق البسكويت.',
        'برد الصينية 45 دقيقة ثم قطعها إلى مربعات أنيقة وزين الوجه بخطوط الشوكولاتة.',
      ],
      ingredients: kunafaIngredients,
      ...makeTotals(kunafaIngredients),
    },
    {
      id: 'recipe-rocky-road',
      title: 'روكي رود المارشميلو والبسكويت والجوز',
      category: 'ضيافة سريعة',
      prepTime: '15 دقيقة',
      servings: 8,
      subtitle: 'قطع شوكولاتة منزلية سريعة مليئة بالمارشميلو الطري والكوكيز وجوز عين الجمل',
      image: '/src/assets/images/recipe_rocky_road_1796328172149.jpg',
      steps: [
        'ذوّب شوكولاتة الحليب على حمام مائي هادئ حتى تصبح لامعة وسائلة تماماً.',
        'اكسر بسكويت الأوريو وجوز عين الجمل إلى قطع متوسطة واخلطها مع المارشميلو.',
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
      subtitle: 'خلطة فطور مشبعة ومقرمشة من رقائق الذرة والشوفان مع الكاجو والزبيب البلدي',
      image: '/src/assets/images/recipe_granola_nuts_1796328172444.jpg',
      steps: [
        'اكسر بسكويت الشوفان خشناً واخلطه مع رقائق الذرة والكاجو المحمص.',
        'حمص الخليط في مقلاة جافة لـ 5 دقائق لتعزيز القرمشة والنكهة الدافئة.',
        'اتركه يبرد ثم أضف الزبيب البلدي واحفظه في برطمان زجاجي للتقديم مع الحليب أو الزبادي.',
      ],
      ingredients: granolaIngredients,
      ...makeTotals(granolaIngredients),
    },
  ];
}

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: 'Q-4821',
    createdAt: 'اليوم · 11:20 ص',
    customerName: 'فهد الحمادي',
    phone: '771234567',
    neighborhood: 'صنعاء · حي حدة',
    street: 'شارع صفر، مبنى 14',
    deliverySlot: 'اليوم · 2:00 م – 4:00 م',
    paymentMethod: 'kuraimi',
    statusStep: 2,
    subtotal: 7100,
    discount: 0,
    deliveryFee: 1000,
    total: 8100,
    items: [
      {
        key: 'lwz-strly-rqm-1::default',
        productId: 'lwz-strly-rqm-1',
        name: 'لوز استرالي رقم 1',
        unit: 'عبوة أصلية',
        price: 6000,
        originalPrice: 6800,
        quantity: 1,
        image: 'https://www.tawfeerhyper.com/storage/product/thumbnail/70003.jpg',
        svgMotif: 'nuts',
      },
      {
        key: 'shwkwlt-kyndr-bw-wld-blhlyb-50jm::default',
        productId: 'shwkwlt-kyndr-bw-wld-blhlyb-50jm',
        name: 'شوكولاتة كيندر ابو ولد بالحليب 50جم',
        unit: '50جم',
        price: 500,
        quantity: 1,
        image:
          'https://www.tawfeerhyper.com/storage/product/thumbnail/80177609.jpg',
        svgMotif: 'chocolate',
      },
      {
        key: 'bskwyt-wlkr-bskrym-blkkw-99jm::default',
        productId: 'bskwyt-wlkr-bskrym-blkkw-99jm',
        name: 'بسكويت اولكر بسكريم بالكاكاو 99جم',
        unit: '99جم',
        price: 300,
        quantity: 2,
        image:
          'https://www.tawfeerhyper.com/storage/product/thumbnail/8690504014201.jpg',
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
      'أصبحنا نختار كل احتياجات البيت من الحلويات والمكسرات والبسكويت في دقائق مع وضوح الأسعار بالريال اليمني والالتزام التام بموعد التوصيل.',
  },
  {
    name: 'طارق باوزير',
    location: 'خور مكسر · عدن',
    quote:
      'البحث السريع وسط أكثر من ألف صنف وفر علينا وقتاً طويلاً، والمنتجات تصل مغلفة بعناية وبنفس السعر المعلن دون أي زيادة.',
  },
  {
    name: 'سلمى المقطري',
    location: 'شارع جمال · تعز',
    quote:
      'ميزة إعادة طلب الفاتورة السابقة بضغطة واحدة وبوكسات التوفير المجمعة جعلت طلبات الأسرة الأسبوعية أسهل وأوفر بكثير.',
  },
];
