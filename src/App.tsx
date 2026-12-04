import { useCallback, useEffect, useMemo, useState } from 'react';
import { BundlesAndProofSection } from './components/BundlesAndProofSection';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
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
import { QuickOfferMode, QuickOffersStrip } from './components/QuickOffersStrip';
import { RecipesSection } from './components/RecipesSection';
import { SplashLogoScreen } from './components/SplashLogoScreen';
import {
  buildDynamicBundles,
  buildDynamicRecipes,
  CATALOG_DATA_URL,
  INITIAL_ORDERS,
  SERVICE_NEIGHBORHOODS,
} from './data/catalog';
import {
  AccentColor,
  Bundle,
  CartItem,
  CategoryId,
  CollectionTab,
  OrderRecord,
  OrderStatusStep,
  Product,
  SortOption,
} from './types';
import { parseCatalogRows, RawCatalogRow } from './utils/parseCatalog';
import { matchesProductSearch } from './utils/searchProducts';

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
      const response = await fetch(CATALOG_DATA_URL);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const rawData = (await response.json()) as RawCatalogRow[];
      const parsed = parseCatalogRows(Array.isArray(rawData) ? rawData : []);
      setCatalogProducts(parsed);
    } catch {
      setCatalogLoadError(
        'تعذر قراءة ملف المنتجات. تأكد من الاتصال وحاول مجدداً.'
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

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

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

  const categoryCounts = useMemo<Record<CategoryId, number>>(() => {
    const counts: Record<CategoryId, number> = {
      all: catalogProducts.length,
      deals: 0,
      chocolates: 0,
      biscuits: 0,
      chips: 0,
      nuts: 0,
      candy: 0,
      favorites: 0,
    };

    const idSet = new Set(catalogProducts.map((p) => p.id));
    counts.favorites = favorites.filter((id) => idSet.has(id)).length;

    for (const product of catalogProducts) {
      counts[product.category] += 1;
      if (product.isHistoricDeal) counts.deals += 1;
    }

    return counts;
  }, [catalogProducts, favorites]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const minVal = minPrice.trim() !== '' ? Number(minPrice) : null;
    const maxVal = maxPrice.trim() !== '' ? Number(maxPrice) : null;

    const list = catalogProducts.filter((product) => {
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
    catalogProducts,
    favorites,
    maxPrice,
    minPrice,
    onlyWithImages,
    searchQuery,
    sortBy,
  ]);

  const handleResetFilters = () => {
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
      <SplashLogoScreen />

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
              onBrowseDeals={() => {
                setActiveOfferMode('weekly');
                setActiveCategory('deals');
              }}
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
              totalCatalogCount={catalogProducts.length}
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
