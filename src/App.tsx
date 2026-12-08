import { useCallback, useEffect, useMemo, useState } from 'react';
import { BundlesAndProofSection } from './components/BundlesAndProofSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CatalogExportModal, ExportScope } from './components/CatalogExportModal';
import { CatalogSection } from './components/CatalogSection';
import { CategoriesView } from './components/CategoriesView';
import { ContactModal } from './components/ContactModal';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { InfoPolicyModal, PolicyTopicId } from './components/InfoPolicyModal';
import { BottomNavTab, MobileBottomNav } from './components/MobileBottomNav';
import { OrderTrackerSection } from './components/OrderTrackerSection';
import { ProductModal } from './components/ProductModal';
import { OfflineIndicator } from './components/PWAInstallButton';
import { QeuConnectModal } from './components/QeuConnectModal';
import { QuickOfferMode, QuickOffersStrip } from './components/QuickOffersStrip';
import { RecipesSection } from './components/RecipesSection';
import { SulimanConnectModal } from './components/SulimanConnectModal';
import { TaibahConnectModal } from './components/TaibahConnectModal';
import { TawfeerConnectModal } from './components/TawfeerConnectModal';
import {
  YemenExtraStoreKey,
  YemenMarketsModal,
} from './components/YemenMarketsModal';
import {
  buildDynamicBundles,
  buildDynamicRecipes,
  CATALOG_DATA_URL,
  INITIAL_ORDERS,
  SERVICE_NEIGHBORHOODS,
  TAWFEER_CATALOG_DATA_URL,
} from './data/catalog';
import {
  AccentColor,
  Bundle,
  CartItem,
  CategoryId,
  CollectionTab,
  OfferPageItem,
  OfferPageSummary,
  OrderRecord,
  OrderStatusStep,
  Product,
  SortOption,
  SulimanModuleId,
} from './types';
import {
  parseCatalogRows,
  parseTawfeerCatalogRows,
  parseYemenOffersCatalogRows,
  SulimanRawRow,
  TawfeerRawRow,
} from './utils/parseCatalog';
import { matchesProductSearch } from './utils/searchProducts';
import {
  fetchSupermarketOffersAuto,
  readCachedSupermarketOffers,
} from './utils/yemenOffersDirect';

const CART_STORAGE_KEY = 'qeu_cart_v2';
const FAVORITES_STORAGE_KEY = 'qeu_favorites_v2';
const ORDERS_STORAGE_KEY = 'qeu_orders_v2';
const THEME_STORAGE_KEY = 'qeu_theme_v1';
const ACCENT_STORAGE_KEY = 'qeu_accent_v1';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [accentColor, setAccentColor] = useState<AccentColor>(() => {
    try {
      const saved = localStorage.getItem(ACCENT_STORAGE_KEY);
      if (
        saved === 'blue' ||
        saved === 'red' ||
        saved === 'emerald' ||
        saved === 'violet'
      ) {
        return saved;
      }
      return 'blue';
    } catch {
      return 'blue';
    }
  });
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [isLoadingCatalog, setIsLoadingCatalog] = useState(true);
  const [catalogLoadError, setCatalogLoadError] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      return saved
        ? JSON.parse(saved)
        : [
            'lwz-strly-rqm-1',
            'shwkwlt-kyndr-bw-wld-blhlyb-50jm',
            'bskwyt-wlkr-bskrym-blkkw-99jm',
          ];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<OrderRecord[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [activeModule, setActiveModule] = useState<SulimanModuleId>('all');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [activeCollection, setActiveCollection] =
    useState<CollectionTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [onlyWithImages, setOnlyWithImages] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('most-ordered');
  const [selectedNeighborhood, setSelectedNeighborhood] = useState<string>(
    SERVICE_NEIGHBORHOODS[0]
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activePolicy, setActivePolicy] = useState<PolicyTopicId | null>(null);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isQeuModalOpen, setIsQeuModalOpen] = useState(false);
  const [isTawfeerModalOpen, setIsTawfeerModalOpen] = useState(false);
  const [isSulimanModalOpen, setIsSulimanModalOpen] = useState(false);
  const [isTaibahModalOpen, setIsTaibahModalOpen] = useState(false);
  const [isYemenMarketsOpen, setIsYemenMarketsOpen] = useState(false);
  const [yemenMarketsFocus, setYemenMarketsFocus] =
    useState<YemenExtraStoreKey | null>(null);
  const [exportInitialScope, setExportInitialScope] = useState<ExportScope>('all');
  const [activeOfferMode, setActiveOfferMode] = useState<QuickOfferMode>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeOrderId, setActiveOrderId] = useState<string>(
    orders[0]?.id ?? INITIAL_ORDERS[0].id
  );
  const [activePage, setActivePage] = useState<'home' | 'categories'>('home');
  const [activeBottomTab, setActiveBottomTab] = useState<BottomNavTab>('home');

  const loadCatalog = useCallback(async () => {
    setIsLoadingCatalog(true);
    setCatalogLoadError(null);
    try {
      const [sulimanRes, tawfeerRes, yemenOffersRows] = await Promise.allSettled([
        fetch(CATALOG_DATA_URL),
        fetch(TAWFEER_CATALOG_DATA_URL),
        fetchSupermarketOffersAuto(),
      ]);

      const combined: Product[] = [];

      if (sulimanRes.status === 'fulfilled' && sulimanRes.value.ok) {
        const rawSuliman = (await sulimanRes.value.json()) as SulimanRawRow[];
        combined.push(
          ...parseCatalogRows(Array.isArray(rawSuliman) ? rawSuliman : [])
        );
      }

      if (tawfeerRes.status === 'fulfilled' && tawfeerRes.value.ok) {
        const rawTawfeer = (await tawfeerRes.value.json()) as TawfeerRawRow[];
        combined.push(
          ...parseTawfeerCatalogRows(
            Array.isArray(rawTawfeer) ? rawTawfeer : [],
            combined.length + 100,
            { allowZeroPrice: true }
          )
        );
      }

      const resolvedYoRows =
        yemenOffersRows.status === 'fulfilled' && yemenOffersRows.value.length > 0
          ? yemenOffersRows.value
          : readCachedSupermarketOffers();

      if (resolvedYoRows.length > 0) {
        combined.push(...parseYemenOffersCatalogRows(resolvedYoRows, 70000));
      }

      if (combined.length === 0) {
        throw new Error('Empty catalog');
      }

      setCatalogProducts(combined);
    } catch {
      setCatalogLoadError(
        'تعذر قراءة ملف الأصناف. تأكد من الاتصال وحاول مجدداً.'
      );
    } finally {
      setIsLoadingCatalog(false);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accentColor);
    try {
      localStorage.setItem(ACCENT_STORAGE_KEY, accentColor);
    } catch {
      // Ignore storage quota errors
    }
  }, [accentColor]);

  const handleOfferItemsExtracted = useCallback(
    (
      offerId: string,
      items: OfferPageItem[],
      pageSummaries?: OfferPageSummary[]
    ) => {
      setCatalogProducts((prev) =>
        prev.map((item) =>
          item.id === offerId
            ? {
                ...item,
                offerPageItems: items,
                offerPageSummaries: pageSummaries ?? item.offerPageSummaries,
              }
            : item
        )
      );
      setSelectedProduct((prev) =>
        prev && prev.id === offerId
          ? {
              ...prev,
              offerPageItems: items,
              offerPageSummaries: pageSummaries ?? prev.offerPageSummaries,
            }
          : prev
      );
    },
    []
  );

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const handleImportTawfeerProducts = useCallback(
    (incoming: Product[]) => {
      if (incoming.length === 0) return 0;
      const existingIds = new Set(catalogProducts.map((p) => p.id));
      const uniqueNew = incoming.filter((p) => !existingIds.has(p.id));
      if (uniqueNew.length > 0) {
        setCatalogProducts((prev) => [...prev, ...uniqueNew]);
      }
      setActiveModule('tawfeer');
      setActiveCategory('all');
      setExportInitialScope('tawfeer');
      return uniqueNew.length;
    },
    [catalogProducts]
  );

  const handleImportQeuProducts = useCallback(
    (incoming: Product[]) => {
      if (incoming.length === 0) return 0;
      const existingIds = new Set(catalogProducts.map((p) => p.id));
      const uniqueNew = incoming.filter((p) => !existingIds.has(p.id));
      if (uniqueNew.length > 0) {
        setCatalogProducts((prev) => [...prev, ...uniqueNew]);
      }
      setActiveModule('qeu');
      setActiveCategory('all');
      setExportInitialScope('qeu');
      return uniqueNew.length;
    },
    [catalogProducts]
  );

  const handleImportSulimanProducts = useCallback(
    (incoming: Product[]) => {
      if (incoming.length === 0) return { added: 0, updated: 0 };
      const incomingById = new Map(incoming.map((p) => [p.id, p]));
      const existingIds = new Set(catalogProducts.map((p) => p.id));

      let updated = 0;
      const refreshed = catalogProducts.map((item) => {
        const match = incomingById.get(item.id);
        if (!match) return item;
        updated += 1;
        return {
          ...item,
          price: match.price,
          originalPrice: match.originalPrice,
          image: match.image ?? item.image,
          hasRealImage: match.hasRealImage || item.hasRealImage,
          categoryLabel: match.categoryLabel || item.categoryLabel,
          isHistoricDeal: match.isHistoricDeal,
          dealTag: match.dealTag,
        };
      });

      const uniqueNew = incoming.filter((p) => !existingIds.has(p.id));
      setCatalogProducts([...refreshed, ...uniqueNew]);
      setActiveModule('suliman');
      setActiveCategory('all');
      setExportInitialScope('suliman');
      return { added: uniqueNew.length, updated };
    },
    [catalogProducts]
  );

  const handleImportTaibahProducts = useCallback(
    (incoming: Product[]) => {
      if (incoming.length === 0) return { added: 0, updated: 0 };
      const incomingById = new Map(incoming.map((p) => [p.id, p]));
      const existingIds = new Set(catalogProducts.map((p) => p.id));

      let updated = 0;
      const refreshed = catalogProducts.map((item) => {
        const match = incomingById.get(item.id);
        if (!match) return item;
        updated += 1;
        return {
          ...item,
          price: match.price > 0 ? match.price : item.price,
          originalPrice: match.originalPrice ?? item.originalPrice,
          image: match.image ?? item.image,
          hasRealImage: match.hasRealImage || item.hasRealImage,
          categoryLabel: match.categoryLabel || item.categoryLabel,
          barcode: match.barcode ?? item.barcode,
          sourceUrl: match.sourceUrl ?? item.sourceUrl,
          isHistoricDeal: match.isHistoricDeal,
          dealTag: match.dealTag,
        };
      });

      const uniqueNew = incoming.filter((p) => !existingIds.has(p.id));
      setCatalogProducts([...refreshed, ...uniqueNew]);
      setActiveModule('taibah');
      setActiveCategory('all');
      setExportInitialScope('taibah');
      return { added: uniqueNew.length, updated };
    },
    [catalogProducts]
  );

  const handleImportYemenMarketProducts = useCallback(
    (storeKey: YemenExtraStoreKey, incoming: Product[]) => {
      if (incoming.length === 0) return { added: 0, updated: 0 };
      const incomingById = new Map(incoming.map((p) => [p.id, p]));
      const existingIdsSnapshot = new Set(catalogProducts.map((p) => p.id));
      const addedCount = incoming.filter(
        (p) => !existingIdsSnapshot.has(p.id)
      ).length;
      const updatedCount = incoming.length - addedCount;

      setCatalogProducts((prev) => {
        const baseList =
          storeKey === 'yemenoffers'
            ? prev.filter(
                (item) =>
                  item.sourceSite !== 'yemenoffers' &&
                  item.moduleKey !== 'yemenoffers'
              )
            : prev;
        const existingIds = new Set(baseList.map((p) => p.id));
        const refreshed = baseList.map((item) => {
          const match = incomingById.get(item.id);
          if (!match) return item;
          return {
            ...item,
            price: match.price > 0 ? match.price : item.price,
            originalPrice: match.originalPrice ?? item.originalPrice,
            image: match.image ?? item.image,
            galleryImages: match.galleryImages ?? item.galleryImages,
            hasRealImage: match.hasRealImage || item.hasRealImage,
            categoryLabel: match.categoryLabel || item.categoryLabel,
            description: match.description || item.description,
            highlights:
              match.highlights.length > 0 ? match.highlights : item.highlights,
            sourceUrl: match.sourceUrl ?? item.sourceUrl,
          };
        });
        const uniqueNew = incoming.filter((p) => !existingIds.has(p.id));
        return [...refreshed, ...uniqueNew];
      });

      setActiveModule(storeKey);
      setActiveCategory('all');
      setExportInitialScope(storeKey);
      return { added: addedCount, updated: updatedCount };
    },
    [catalogProducts]
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  const moduleCounts = useMemo<Record<SulimanModuleId, number>>(() => {
    const counts: Record<SulimanModuleId, number> = {
      all: catalogProducts.length,
      suliman: 0,
      hyper: 0,
      mall: 0,
      mathaq: 0,
      tawfeer: 0,
      qeu: 0,
      taibah: 0,
      smsm: 0,
      yemenfiy: 0,
      yemenoffers: 0,
      mandrain: 0,
      azab: 0,
    };
    for (const p of catalogProducts) {
      if (p.sourceSite === 'tawfeer' || p.moduleKey === 'tawfeer') {
        counts.tawfeer += 1;
      } else if (p.sourceSite === 'qeu' || p.moduleKey === 'qeu') {
        counts.qeu += 1;
      } else if (p.sourceSite === 'taibah' || p.moduleKey === 'taibah') {
        counts.taibah += 1;
      } else if (p.sourceSite === 'smsm' || p.moduleKey === 'smsm') {
        counts.smsm += 1;
      } else if (p.sourceSite === 'yemenfiy' || p.moduleKey === 'yemenfiy') {
        counts.yemenfiy += 1;
      } else if (p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers') {
        counts.yemenoffers += 1;
      } else if (p.sourceSite === 'mandrain' || p.moduleKey === 'mandrain') {
        counts.mandrain += 1;
      } else if (p.sourceSite === 'azab' || p.moduleKey === 'azab') {
        counts.azab += 1;
      } else {
        counts.suliman += 1;
        if (p.moduleKey === 'hyper') counts.hyper += 1;
        else if (p.moduleKey === 'mall') counts.mall += 1;
        else if (p.moduleKey === 'mathaq') counts.mathaq += 1;
      }
    }
    return counts;
  }, [catalogProducts]);

  const categoryCounts = useMemo<Record<CategoryId, number>>(() => {
    const counts: Record<CategoryId, number> = {
      all: 0,
      deals: 0,
      chocolates: 0,
      biscuits: 0,
      chips: 0,
      nuts: 0,
      candy: 0,
      drinks: 0,
      pantry: 0,
      care: 0,
      fashion: 0,
      electronics: 0,
      food: 0,
      favorites: 0,
    };

    const scoped =
      activeModule === 'all'
        ? catalogProducts
        : activeModule === 'suliman'
        ? catalogProducts.filter(
            (p) =>
              p.sourceSite !== 'tawfeer' &&
              p.moduleKey !== 'tawfeer' &&
              p.sourceSite !== 'qeu' &&
              p.moduleKey !== 'qeu' &&
              p.sourceSite !== 'taibah' &&
              p.moduleKey !== 'taibah' &&
              p.sourceSite !== 'smsm' &&
              p.moduleKey !== 'smsm' &&
              p.sourceSite !== 'yemenfiy' &&
              p.moduleKey !== 'yemenfiy' &&
              p.sourceSite !== 'yemenoffers' &&
              p.moduleKey !== 'yemenoffers' &&
              p.sourceSite !== 'mandrain' &&
              p.moduleKey !== 'mandrain' &&
              p.sourceSite !== 'azab' &&
              p.moduleKey !== 'azab'
          )
        : activeModule === 'tawfeer'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'tawfeer' || p.moduleKey === 'tawfeer'
          )
        : activeModule === 'qeu'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'qeu' || p.moduleKey === 'qeu'
          )
        : activeModule === 'taibah'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'taibah' || p.moduleKey === 'taibah'
          )
        : activeModule === 'smsm'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'smsm' || p.moduleKey === 'smsm'
          )
        : activeModule === 'yemenfiy'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'yemenfiy' || p.moduleKey === 'yemenfiy'
          )
        : activeModule === 'yemenoffers'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'yemenoffers' || p.moduleKey === 'yemenoffers'
          )
        : activeModule === 'mandrain'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'mandrain' || p.moduleKey === 'mandrain'
          )
        : activeModule === 'azab'
        ? catalogProducts.filter(
            (p) => p.sourceSite === 'azab' || p.moduleKey === 'azab'
          )
        : catalogProducts.filter((p) => p.moduleKey === activeModule);

    counts.all = scoped.length;
    const idSet = new Set(scoped.map((p) => p.id));
    counts.favorites = favorites.filter((id) => idSet.has(id)).length;

    for (const product of scoped) {
      counts[product.category] += 1;
      if (product.isHistoricDeal) counts.deals += 1;
    }

    return counts;
  }, [activeModule, catalogProducts, favorites]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice.trim() !== '' ? Number(minPrice) : null;
    const maxVal = maxPrice.trim() !== '' ? Number(maxPrice) : null;

    const list = catalogProducts.filter((product) => {
      if (activeModule === 'suliman') {
        if (
          product.sourceSite === 'tawfeer' ||
          product.moduleKey === 'tawfeer' ||
          product.sourceSite === 'qeu' ||
          product.moduleKey === 'qeu' ||
          product.sourceSite === 'taibah' ||
          product.moduleKey === 'taibah' ||
          product.sourceSite === 'smsm' ||
          product.moduleKey === 'smsm' ||
          product.sourceSite === 'yemenfiy' ||
          product.moduleKey === 'yemenfiy' ||
          product.sourceSite === 'yemenoffers' ||
          product.moduleKey === 'yemenoffers' ||
          product.sourceSite === 'mandrain' ||
          product.moduleKey === 'mandrain' ||
          product.sourceSite === 'azab' ||
          product.moduleKey === 'azab'
        ) {
          return false;
        }
      } else if (activeModule === 'tawfeer') {
        if (product.sourceSite !== 'tawfeer' && product.moduleKey !== 'tawfeer') {
          return false;
        }
      } else if (activeModule === 'qeu') {
        if (product.sourceSite !== 'qeu' && product.moduleKey !== 'qeu') {
          return false;
        }
      } else if (activeModule === 'taibah') {
        if (product.sourceSite !== 'taibah' && product.moduleKey !== 'taibah') {
          return false;
        }
      } else if (activeModule === 'smsm') {
        if (product.sourceSite !== 'smsm' && product.moduleKey !== 'smsm') {
          return false;
        }
      } else if (activeModule === 'yemenfiy') {
        if (product.sourceSite !== 'yemenfiy' && product.moduleKey !== 'yemenfiy') {
          return false;
        }
      } else if (activeModule === 'yemenoffers') {
        if (
          product.sourceSite !== 'yemenoffers' &&
          product.moduleKey !== 'yemenoffers'
        ) {
          return false;
        }
      } else if (activeModule === 'mandrain') {
        if (product.sourceSite !== 'mandrain' && product.moduleKey !== 'mandrain') {
          return false;
        }
      } else if (activeModule === 'azab') {
        if (product.sourceSite !== 'azab' && product.moduleKey !== 'azab') {
          return false;
        }
      } else if (activeModule !== 'all' && product.moduleKey !== activeModule) {
        return false;
      }
      if (activeCategory === 'deals' && !product.isHistoricDeal) return false;
      if (activeCategory === 'favorites' && !favorites.includes(product.id))
        return false;
      if (
        activeCategory !== 'all' &&
        activeCategory !== 'deals' &&
        activeCategory !== 'favorites' &&
        product.category !== activeCategory
      ) {
        return false;
      }

      if (onlyWithImages && !product.hasRealImage) return false;
      if (minVal !== null && Number.isFinite(minVal) && product.price < minVal)
        return false;
      if (maxVal !== null && Number.isFinite(maxVal) && product.price > maxVal)
        return false;

      if (activeCollection === 'featured' && !product.isHistoricDeal)
        return false;
      if (activeCollection === 'best-selling' && !product.hasRealImage)
        return false;
      if (
        activeCollection === 'top-rated' &&
        product.category !== 'nuts' &&
        product.category !== 'chocolates' &&
        !product.originalPrice
      ) {
        return false;
      }

      if (!q) return true;
      return matchesProductSearch(product, q);
    });

    return [...list].sort((a, b) => {
      if (activeCollection === 'latest' && sortBy === 'popular') {
        return a.popularity - b.popularity;
      }
      if (sortBy === 'most-ordered') return a.sourceOrder - b.sourceOrder;
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'savings') {
        const savA = a.originalPrice
          ? (a.originalPrice - a.price) / a.originalPrice
          : a.isHistoricDeal
          ? 0.05
          : 0;
        const savB = b.originalPrice
          ? (b.originalPrice - b.price) / b.originalPrice
          : b.isHistoricDeal
          ? 0.05
          : 0;
        if (savB !== savA) return savB - savA;
      }
      return b.popularity - a.popularity;
    });
  }, [
    activeCategory,
    activeCollection,
    activeModule,
    catalogProducts,
    favorites,
    maxPrice,
    minPrice,
    onlyWithImages,
    searchQuery,
    sortBy,
  ]);

  const handleResetFilters = () => {
    setActiveModule('all');
    setActiveCategory('all');
    setActiveCollection('all');
    setActiveOfferMode(null);
    setSearchQuery('');
    setMinPrice('');
    setMaxPrice('');
    setOnlyWithImages(false);
    setSortBy('most-ordered');
  };

  const dynamicBundles = useMemo(
    () => buildDynamicBundles(catalogProducts),
    [catalogProducts]
  );

  const dynamicRecipes = useMemo(
    () => buildDynamicRecipes(catalogProducts),
    [catalogProducts]
  );

  const totalCartItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalCartAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const getProductQuantity = (productId: string) =>
    cart
      .filter((item) => item.productId === productId)
      .reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = (
    product: Product,
    quantity = 1,
    variantId?: string
  ) => {
    const variant =
      product.variants?.find((v) => v.id === variantId) ?? product.variants?.[0];
    const key = `${product.id}::${variant?.id ?? 'default'}`;
    const price = variant ? variant.price : product.price;
    const originalPrice = variant
      ? variant.originalPrice
      : product.originalPrice;

    setCart((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          variantId: variant?.id,
          variantLabel: variant?.label,
          name: product.name,
          unit: product.unit,
          price,
          originalPrice,
          quantity,
          image: product.image,
          svgMotif: product.svgMotif,
        },
      ];
    });
  };

  const updateProductQuantity = (productId: string, delta: number) => {
    setCart((prev) => {
      const targetIndex = prev.findIndex((i) => i.productId === productId);
      if (targetIndex === -1) return prev;
      const updated = [...prev];
      const target = updated[targetIndex];
      const nextQty = target.quantity + delta;
      if (nextQty <= 0) {
        updated.splice(targetIndex, 1);
      } else {
        updated[targetIndex] = { ...target, quantity: nextQty };
      }
      return updated;
    });
  };

  const updateCartItemQuantity = (key: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.key === key
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  };

  const addBundleToCart = (bundle: Bundle) => {
    bundle.productIds.forEach(({ productId, quantity }) => {
      const product = catalogProducts.find((p) => p.id === productId);
      if (product) addToCart(product, quantity);
    });
  };

  const addRecipeIngredientsToCart = (
    itemsToAdd: { product: Product; quantity: number }[]
  ) => {
    itemsToAdd.forEach(({ product, quantity }) => {
      addToCart(product, quantity);
    });
  };

  const toggleFavorite = (productId: string) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setActiveOrderId(order.id);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId || order.statusStep >= 3) return order;
        return {
          ...order,
          statusStep: (order.statusStep + 1) as OrderStatusStep,
        };
      })
    );
  };

  const handleReorder = (order: OrderRecord) => {
    setCart((prev) => {
      const next = [...prev];
      order.items.forEach((orderItem) => {
        const existingIndex = next.findIndex((c) => c.key === orderItem.key);
        if (existingIndex >= 0) {
          next[existingIndex] = {
            ...next[existingIndex],
            quantity: next[existingIndex].quantity + orderItem.quantity,
          };
        } else {
          next.push({ ...orderItem });
        }
      });
      return next;
    });
    setIsCartOpen(true);
  };

  const handleTrackNewOrder = (orderId: string) => {
    setActiveOrderId(orderId);
    setActivePage('home');
    setActiveBottomTab('account');
    window.setTimeout(() => {
      const el = document.getElementById('tracking');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const scrollToHomeSection = (sectionId: string, tab: BottomNavTab) => {
    setActivePage('home');
    setActiveBottomTab(tab);
    window.setTimeout(() => {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handlePickFromCategories = (
    category: CategoryId,
    searchTerm?: string
  ) => {
    setActiveCategory(category);
    setSearchQuery(searchTerm ?? '');
    setActivePage('home');
    setActiveBottomTab('home');
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSubmitTopSearch = (fromCategories = false) => {
    setActiveCategory('all');
    setActiveCollection('all');
    setActiveOfferMode(null);
    if (fromCategories) {
      setActivePage('home');
      setActiveBottomTab('home');
    }
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  const handleSelectQuickOffer = (mode: Exclude<QuickOfferMode, null>) => {
    setActiveOfferMode(mode);
    setSearchQuery('');
    if (mode === 'weekly') {
      setActiveCategory('deals');
      setActiveCollection('all');
      setSortBy('savings');
    } else if (mode === 'monthly') {
      setActiveCategory('all');
      setActiveCollection('top-rated');
      setSortBy('savings');
    } else {
      setActiveCategory('all');
      setActiveCollection('featured');
      setSortBy('most-ordered');
    }
    window.setTimeout(() => {
      const el = document.getElementById('catalog');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] dark:bg-[#0B1017] text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <main className="flex-1">
        {activePage === 'categories' ? (
          <CategoriesView
            products={catalogProducts}
            selectedNeighborhood={selectedNeighborhood}
            onNeighborhoodChange={setSelectedNeighborhood}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onPickCategory={handlePickFromCategories}
            onJumpToRecipes={() => scrollToHomeSection('recipes', 'recipes')}
            onSearchSubmit={() => handleSubmitTopSearch(true)}
            onSelectProduct={setSelectedProduct}
            getProductQuantity={getProductQuantity}
            onAddToCart={(product) => addToCart(product, 1)}
            onUpdateProductQuantity={updateProductQuantity}
          />
        ) : (
          <>
            <Hero
              products={catalogProducts}
              totalProductCount={catalogProducts.length}
              selectedNeighborhood={selectedNeighborhood}
              onNeighborhoodChange={setSelectedNeighborhood}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              onSubmitSearch={() => handleSubmitTopSearch(false)}
              onSelectProduct={setSelectedProduct}
              getProductQuantity={getProductQuantity}
              onAddToCart={(product) => addToCart(product, 1)}
              onUpdateProductQuantity={updateProductQuantity}
              cartTotal={totalCartAmount}
              onOpenCart={() => setIsCartOpen(true)}
              onOpenExport={() => {
                setExportInitialScope('all');
                setIsExportOpen(true);
              }}
              onOpenSulimanConnect={() => setIsSulimanModalOpen(true)}
              onOpenTawfeerExport={() => {
                setActiveModule('tawfeer');
                setActiveCategory('all');
                setExportInitialScope('tawfeer');
                setIsExportOpen(true);
              }}
              onOpenTawfeerConnect={() => setIsTawfeerModalOpen(true)}
              onOpenQeuConnect={() => setIsQeuModalOpen(true)}
              onOpenTaibahConnect={() => setIsTaibahModalOpen(true)}
              onOpenYemenMarkets={() => {
                setYemenMarketsFocus(null);
                setIsYemenMarketsOpen(true);
              }}
              onOpenSupermarketOffers={() => {
                setActiveModule('yemenoffers');
                setActiveCategory('all');
                window.setTimeout(() => {
                  const el = document.getElementById('catalog');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 50);
              }}
              onBrowseDeals={() => {
                setActiveOfferMode('weekly');
                setActiveCategory('deals');
              }}
              isLoadingOffers={isLoadingCatalog}
            />

            <QuickOffersStrip
              activeMode={activeOfferMode}
              onSelectWeekly={() => handleSelectQuickOffer('weekly')}
              onSelectMonthly={() => handleSelectQuickOffer('monthly')}
              onSelectStoreOffers={() => handleSelectQuickOffer('store')}
              onOpenContact={() => setIsContactOpen(true)}
            />

            <CatalogSection
              products={filteredProducts}
              allProducts={catalogProducts}
              totalCatalogCount={catalogProducts.length}
              activeModule={activeModule}
              onModuleChange={(mod) => {
                setActiveModule(mod);
                setActiveCategory('all');
              }}
              moduleCounts={moduleCounts}
              categoryCounts={categoryCounts}
              isLoading={isLoadingCatalog}
              loadError={catalogLoadError}
              onRetryLoad={loadCatalog}
              activeCategory={activeCategory}
              onCategoryChange={(cat) => {
                setActiveOfferMode(null);
                setActiveCategory(cat);
              }}
              activeCollection={activeCollection}
              onCollectionChange={(col) => {
                setActiveOfferMode(null);
                setActiveCollection(col);
              }}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              minPrice={minPrice}
              maxPrice={maxPrice}
              onPriceRangeChange={(min, max) => {
                setMinPrice(min);
                setMaxPrice(max);
              }}
              onlyWithImages={onlyWithImages}
              onOnlyWithImagesChange={setOnlyWithImages}
              onResetFilters={handleResetFilters}
              sortBy={sortBy}
              onSortChange={setSortBy}
              theme={theme}
              onThemeChange={setTheme}
              accentColor={accentColor}
              onAccentColorChange={setAccentColor}
              favorites={favorites}
              onToggleFavorite={toggleFavorite}
              getProductQuantity={getProductQuantity}
              onAddToCart={(product) => addToCart(product, 1)}
              onUpdateProductQuantity={updateProductQuantity}
              onSelectProduct={setSelectedProduct}
              onOpenExport={() => {
                setExportInitialScope(activeModule);
                setIsExportOpen(true);
              }}
              onOpenQeuConnect={() => setIsQeuModalOpen(true)}
              onOpenTawfeerConnect={() => setIsTawfeerModalOpen(true)}
              onOpenSulimanConnect={() => setIsSulimanModalOpen(true)}
              onOpenTaibahConnect={() => setIsTaibahModalOpen(true)}
              onOpenYemenMarkets={(focusStore) => {
                setYemenMarketsFocus(focusStore ?? null);
                setIsYemenMarketsOpen(true);
              }}
            />

            <BundlesAndProofSection
              bundles={dynamicBundles}
              onAddBundle={addBundleToCart}
              onSelectProduct={setSelectedProduct}
            />

            <RecipesSection
              recipes={dynamicRecipes}
              onAddRecipeIngredients={addRecipeIngredientsToCart}
              onSelectProduct={setSelectedProduct}
              onOpenCart={() => setIsCartOpen(true)}
            />

            <OrderTrackerSection
              orders={orders}
              activeOrderId={activeOrderId}
              onSelectOrder={setActiveOrderId}
              onAdvanceOrderStatus={handleAdvanceOrderStatus}
              onReorder={handleReorder}
            />
          </>
        )}
      </main>

      <div className="pb-24">
        <Footer
          onSelectCollection={(col) => {
            setActiveCollection(col);
            scrollToHomeSection('catalog', 'home');
          }}
          onOpenPolicy={setActivePolicy}
        />
      </div>

      <MobileBottomNav
        activeTab={activeBottomTab}
        cartCount={totalCartItems}
        onSelectHome={() => {
          handleResetFilters();
          setActivePage('home');
          setActiveBottomTab('home');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectCategories={() => {
          setActivePage('categories');
          setActiveBottomTab('categories');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSelectRecipes={() => scrollToHomeSection('recipes', 'recipes')}
        onOpenCart={() => setIsCartOpen(true)}
        onSelectAccount={() => scrollToHomeSection('tracking', 'account')}
      />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddWithVariant={addToCart}
        onOfferItemsExtracted={handleOfferItemsExtracted}
      />

      <InfoPolicyModal
        topic={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      <ContactModal
        isOpen={isContactOpen}
        onClose={() => setIsContactOpen(false)}
        defaultNeighborhood={selectedNeighborhood}
      />

      <CatalogExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        allProducts={catalogProducts}
        filteredProducts={filteredProducts}
        initialScope={exportInitialScope}
        onImportTawfeerProducts={handleImportTawfeerProducts}
        onOpenQeuConnect={() => setIsQeuModalOpen(true)}
        onOpenTawfeerConnect={() => setIsTawfeerModalOpen(true)}
        onOpenSulimanConnect={() => setIsSulimanModalOpen(true)}
        onOpenTaibahConnect={() => setIsTaibahModalOpen(true)}
        onOpenYemenMarkets={(focusStore) => {
          setYemenMarketsFocus(focusStore ?? null);
          setIsYemenMarketsOpen(true);
        }}
      />

      <SulimanConnectModal
        isOpen={isSulimanModalOpen}
        onClose={() => setIsSulimanModalOpen(false)}
        existingCount={moduleCounts.suliman}
        onImportProducts={handleImportSulimanProducts}
      />

      <TawfeerConnectModal
        isOpen={isTawfeerModalOpen}
        onClose={() => setIsTawfeerModalOpen(false)}
        existingCount={moduleCounts.tawfeer}
        onImportProducts={handleImportTawfeerProducts}
      />

      <QeuConnectModal
        isOpen={isQeuModalOpen}
        onClose={() => setIsQeuModalOpen(false)}
        existingCount={moduleCounts.qeu}
        onImportProducts={handleImportQeuProducts}
      />

      <TaibahConnectModal
        isOpen={isTaibahModalOpen}
        onClose={() => setIsTaibahModalOpen(false)}
        existingCount={moduleCounts.taibah}
        onImportProducts={handleImportTaibahProducts}
      />

      <YemenMarketsModal
        isOpen={isYemenMarketsOpen}
        onClose={() => setIsYemenMarketsOpen(false)}
        initialFocusStore={yemenMarketsFocus}
        storeCounts={{
          smsm: moduleCounts.smsm,
          yemenfiy: moduleCounts.yemenfiy,
          yemenoffers: moduleCounts.yemenoffers,
          mandrain: moduleCounts.mandrain,
          azab: moduleCounts.azab,
        }}
        onImportProducts={handleImportYemenMarketProducts}
      />

      <CartCheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        defaultNeighborhood={selectedNeighborhood}
        onUpdateQuantity={updateCartItemQuantity}
        onRemoveItem={removeCartItem}
        onClearCart={() => setCart([])}
        onPlaceOrder={handlePlaceOrder}
        onTrackNewOrder={handleTrackNewOrder}
      />

      <OfflineIndicator />
    </div>
  );
}
