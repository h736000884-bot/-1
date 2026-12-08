import { useMemo } from 'react';
import {
  ArrowLeft,
  CalendarClock,
  ChevronLeft,
  Flame,
  MapPin,
  Sparkles,
  Tag,
} from 'lucide-react';
import { HERO_IMAGE, SERVICE_NEIGHBORHOODS } from '../data/catalog';
import { CategoryId, Product, SvgMotif } from '../types';
import { ProductVisual } from './ProductVisual';
import { SearchBarWithResults } from './SearchBarWithResults';

interface CategoriesViewProps {
  products: Product[];
  selectedNeighborhood: string;
  onNeighborhoodChange: (neighborhood: string) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onPickCategory: (category: CategoryId, searchTerm?: string) => void;
  onJumpToRecipes: () => void;
  onSearchSubmit: () => void;
  onSelectProduct: (product: Product) => void;
  getProductQuantity: (productId: string) => number;
  onAddToCart: (product: Product) => void;
  onUpdateProductQuantity: (productId: string, delta: number) => void;
}

interface SubCategoryTile {
  id: string;
  label: string;
  targetCategory: CategoryId;
  searchTerm?: string;
  matchKeyword?: string;
  fallbackMotif: SvgMotif;
  fallbackImage?: string;
}

interface CategoryGroup {
  id: string;
  title: string;
  icon: 'sparkles' | 'tag';
  seeAllCategory: CategoryId;
  tiles: SubCategoryTile[];
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: 'sweets-chocolates',
    title: 'الشوكولاتة والبسكويت',
    icon: 'sparkles',
    seeAllCategory: 'chocolates',
    tiles: [
      {
        id: 'tile-choc-milk',
        label: 'شوكولاتة وكاكاو',
        targetCategory: 'chocolates',
        matchKeyword: 'كيندر',
        fallbackMotif: 'chocolate',
      },
      {
        id: 'tile-nutella-spread',
        label: 'كريمة النوتيلا والدهن',
        targetCategory: 'chocolates',
        searchTerm: 'نوتيلا',
        matchKeyword: 'نوتيلا',
        fallbackMotif: 'chocolate',
      },
      {
        id: 'tile-kunafa',
        label: 'شوكولاتة الكنافة والفستق',
        targetCategory: 'chocolates',
        searchTerm: 'كنافة',
        matchKeyword: 'كنافة',
        fallbackMotif: 'chocolate',
      },
      {
        id: 'tile-biscuit-wafer',
        label: 'بسكويت وويفر',
        targetCategory: 'biscuits',
        matchKeyword: 'اولكر',
        fallbackMotif: 'biscuit',
      },
      {
        id: 'tile-digestive',
        label: 'دايجستيف والشاي',
        targetCategory: 'biscuits',
        searchTerm: 'دايجستيف',
        matchKeyword: 'دايجستيف',
        fallbackMotif: 'biscuit',
      },
      {
        id: 'tile-cake',
        label: 'كيك ورولز',
        targetCategory: 'biscuits',
        searchTerm: 'كيك',
        matchKeyword: 'كيك',
        fallbackMotif: 'biscuit',
      },
      {
        id: 'tile-candy',
        label: 'حلويات وعلكة',
        targetCategory: 'candy',
        matchKeyword: 'منتوس',
        fallbackMotif: 'candy',
      },
      {
        id: 'tile-marshmallow',
        label: 'مارشميلو وتوفي',
        targetCategory: 'candy',
        searchTerm: 'مارشملو',
        matchKeyword: 'مارشملو',
        fallbackMotif: 'candy',
      },
    ],
  },
  {
    id: 'snacks-nuts',
    title: 'المقرمشات والمكسرات',
    icon: 'tag',
    seeAllCategory: 'nuts',
    tiles: [
      {
        id: 'tile-chips',
        label: 'بطاطس وشيبس',
        targetCategory: 'chips',
        matchKeyword: 'بطاطس',
        fallbackMotif: 'chips',
      },
      {
        id: 'tile-tortilla',
        label: 'رقائق الذرة والتورتيلا',
        targetCategory: 'chips',
        searchTerm: 'تورتيلا',
        matchKeyword: 'تاكيس',
        fallbackMotif: 'chips',
      },
      {
        id: 'tile-popcorn',
        label: 'فشار وبفك',
        targetCategory: 'chips',
        searchTerm: 'فشار',
        matchKeyword: 'فشار',
        fallbackMotif: 'chips',
      },
      {
        id: 'tile-almonds',
        label: 'لوز وكاجو ومكسرات',
        targetCategory: 'nuts',
        matchKeyword: 'لوز',
        fallbackMotif: 'nuts',
      },
      {
        id: 'tile-raisins',
        label: 'زبيب بلدي ومجففات',
        targetCategory: 'nuts',
        searchTerm: 'زبيب',
        matchKeyword: 'زبيب',
        fallbackMotif: 'nuts',
      },
      {
        id: 'tile-seeds',
        label: 'حب دوار الشمس والقرع',
        targetCategory: 'nuts',
        searchTerm: 'دوار',
        matchKeyword: 'دوار',
        fallbackMotif: 'nuts',
      },
      {
        id: 'tile-peanuts',
        label: 'فول سوداني محمص',
        targetCategory: 'nuts',
        searchTerm: 'فول سوداني',
        matchKeyword: 'فول سوداني',
        fallbackMotif: 'nuts',
      },
      {
        id: 'tile-deals',
        label: 'عروض الجملة والتوفير',
        targetCategory: 'deals',
        fallbackMotif: 'chocolate',
        fallbackImage: '/src/assets/images/bundle_family_box_1796325307680.jpg',
      },
    ],
  },
  {
    id: 'pantry-breakfast',
    title: 'المقاضي ومنتجات الإفطار',
    icon: 'sparkles',
    seeAllCategory: 'biscuits',
    tiles: [
      {
        id: 'tile-cornflakes',
        label: 'رقائق الذرة وكورن فلكس',
        targetCategory: 'all',
        searchTerm: 'كورن فلكس',
        matchKeyword: 'كورن فلكس',
        fallbackMotif: 'biscuit',
        fallbackImage: '/src/assets/images/cat_pantry_rice_1796325307355.jpg',
      },
      {
        id: 'tile-oats',
        label: 'بسكويت الشوفان والنخالة',
        targetCategory: 'all',
        searchTerm: 'شوفان',
        matchKeyword: 'شوفان',
        fallbackMotif: 'biscuit',
        fallbackImage: '/src/assets/images/cat_dairy_bakery_1796325306413.jpg',
      },
      {
        id: 'tile-dates',
        label: 'بسكويت التمر والسمسم',
        targetCategory: 'all',
        searchTerm: 'تمر',
        matchKeyword: 'تمر',
        fallbackMotif: 'dates',
      },
      {
        id: 'tile-baking',
        label: 'مستلزمات الحلى والطبخ',
        targetCategory: 'pantry',
        searchTerm: 'كريمة',
        matchKeyword: 'كريمة',
        fallbackMotif: 'chocolate',
        fallbackImage: '/src/assets/images/cat_coffee_drinks_1796325307266.jpg',
      },
      {
        id: 'tile-drinks',
        label: 'المشروبات والعصائر',
        targetCategory: 'drinks',
        matchKeyword: 'عصير',
        fallbackMotif: 'sparkling-water',
      },
      {
        id: 'tile-care',
        label: 'العناية والتجميل',
        targetCategory: 'care',
        matchKeyword: 'سيروم',
        fallbackMotif: 'detergent',
      },
      {
        id: 'tile-fashion',
        label: 'الأزياء والعطور',
        targetCategory: 'fashion',
        matchKeyword: 'عطر',
        fallbackMotif: 'honey',
      },
      {
        id: 'tile-food',
        label: 'المطاعم والوجبات',
        targetCategory: 'food',
        matchKeyword: 'برجر',
        fallbackMotif: 'apples',
      },
    ],
  },
];

export function CategoriesView({
  products,
  selectedNeighborhood,
  onNeighborhoodChange,
  searchQuery,
  onSearchChange,
  onPickCategory,
  onJumpToRecipes,
  onSearchSubmit,
  onSelectProduct,
  getProductQuantity,
  onAddToCart,
  onUpdateProductQuantity,
}: CategoriesViewProps) {
  const tileImages = useMemo(() => {
    const map = new Map<string, string>();
    const withImages = products.filter((p) => p.hasRealImage && p.image);

    for (const group of CATEGORY_GROUPS) {
      for (const tile of group.tiles) {
        if (tile.fallbackImage) {
          map.set(tile.id, tile.fallbackImage);
          continue;
        }
        const matched = tile.matchKeyword
          ? withImages.find((p) => p.name.includes(tile.matchKeyword!))
          : undefined;
        const catFallback =
          matched ??
          withImages.find(
            (p) =>
              tile.targetCategory !== 'all' &&
              tile.targetCategory !== 'deals' &&
              p.category === tile.targetCategory
          );
        if (catFallback?.image) {
          map.set(tile.id, catFallback.image);
        }
      }
    }
    return map;
  }, [products]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1017] pb-28">
      {/* Top Mint-Wash Header Area matching the Categories screenshot */}
      <div
        className="border-b border-slate-200/70 dark:border-white/10"
        style={{
          background:
            'linear-gradient(180deg, rgba(212, 241, 246, 0.92) 0%, rgba(248, 250, 252, 1) 100%)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-5 dark:bg-[#0F1520]">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/1417f5b7-8585-42a4-931d-7dc84a48d5e6_e27e48de.jpg"
                alt="شعار هايبر ون"
                className="w-9 h-9 rounded-xl object-cover border border-[#1593A7]/30 shadow-xs shrink-0"
              />
              <span className="font-display text-2xl sm:text-3xl font-bold text-[#0E7C8E] dark:text-[#67D5E6] tracking-tight">
                هايبر ون
              </span>
            </div>

            <div className="flex flex-col items-end gap-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white/85 dark:bg-white/10 border border-dashed border-[#1593A7]/50 text-xs font-semibold text-[#0E6D7D] dark:text-[#7DE3F2]">
                <CalendarClock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>توصيل مجدول</span>
              </div>

              <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-[#0E7C8E] dark:text-[#67D5E6]" aria-hidden="true" />
                <label htmlFor="cat-neighborhood" className="sr-only">
                  منطقة التوصيل
                </label>
                <select
                  id="cat-neighborhood"
                  value={selectedNeighborhood}
                  onChange={(e) => onNeighborhoodChange(e.target.value)}
                  className="bg-transparent font-semibold focus:outline-none cursor-pointer"
                >
                  {SERVICE_NEIGHBORHOODS.map((area) => (
                    <option
                      key={area}
                      value={area}
                      className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    >
                      {area}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Live Search Pill */}
          <SearchBarWithResults
            products={products}
            searchQuery={searchQuery}
            onSearchChange={onSearchChange}
            onSubmitSearch={onSearchSubmit}
            onSelectProduct={onSelectProduct}
            getProductQuantity={getProductQuantity}
            onAddToCart={onAddToCart}
            onUpdateProductQuantity={onUpdateProductQuantity}
            placeholder="ابحث عن منتج، قسم أو باركود..."
            ariaLabel="ابحث في الأقسام والمنتجات"
            variant="categories"
          />
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 space-y-8">
        {/* Rounded Blue Promo Card Banner ("وصفات هايبر ون") */}
        <button
          type="button"
          onClick={onJumpToRecipes}
          className="w-full text-right rounded-2xl overflow-hidden shadow-md p-4 sm:p-6 grid grid-cols-12 gap-4 items-center cursor-pointer transition-transform hover:-translate-y-0.5"
          style={{
            background:
              'linear-gradient(135deg, #2157E8 0%, #3E7EF7 55%, #5FA8FF 100%)',
          }}
        >
          <div className="col-span-7 sm:col-span-8 flex flex-col items-start text-white">
            <h2 className="font-display text-lg sm:text-2xl font-bold leading-snug">
              وصفات وطبخات هايبر ون
            </h2>
            <p className="text-[11px] sm:text-sm text-white/90 mt-1 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>كل الطبخات ومكوناتها في قسم واحد وبأسعار الجملة</span>
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 bg-[#0B4F9E] text-white text-xs font-bold px-4 py-1.5 rounded-full">
              <span>شوف كل الوصفات</span>
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </div>

          <div className="col-span-5 sm:col-span-4">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-white/15 border border-white/25">
              <img
                src={HERO_IMAGE}
                alt="سلة مقاضي وطبخات هايبر ون"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </button>

        {/* Grouped 4-Column Category Tiles */}
        {CATEGORY_GROUPS.map((group) => (
          <section key={group.id} aria-labelledby={`group-${group.id}`}>
            <div className="flex items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                {group.icon === 'sparkles' ? (
                  <Sparkles
                    className="w-5 h-5 text-amber-500 shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <Tag
                    className="w-5 h-5 text-[#1455AC] dark:text-[#60A5FA] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <h2
                  id={`group-${group.id}`}
                  className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white"
                >
                  {group.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onPickCategory(group.seeAllCategory)}
                className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#0E7C8E] dark:text-[#67D5E6] hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>عرض الكل</span>
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
              {group.tiles.map((tile) => {
                const imgSrc = tileImages.get(tile.id);
                return (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() =>
                      onPickCategory(tile.targetCategory, tile.searchTerm)
                    }
                    className="group flex flex-col items-center text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand)] rounded-2xl"
                  >
                    <div
                      className="w-full aspect-square rounded-2xl overflow-hidden border border-[#CDEBF0] dark:border-white/10 p-1.5 sm:p-2 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:shadow-sm"
                      style={{
                        background:
                          'linear-gradient(180deg, #DCF3F7 0%, #F4FBFC 100%)',
                      }}
                    >
                      <ProductVisual
                        image={imgSrc}
                        svgMotif={tile.fallbackMotif}
                        alt={tile.label}
                        className="w-full h-full rounded-xl"
                      />
                    </div>
                    <span className="mt-2 text-[11px] sm:text-xs font-semibold text-slate-800 dark:text-slate-200 leading-snug line-clamp-2 group-hover:text-[var(--brand-ink)]">
                      {tile.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
