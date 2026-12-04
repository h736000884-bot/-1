import { useState } from 'react';
import {
  Check,
  ChefHat,
  ChevronDown,
  ChevronUp,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react';
import { Product, Recipe } from '../types';
import { formatCurrency } from '../utils/formatPrice';
import { ProductVisual } from './ProductVisual';
import { SavingsBadge } from './SavingsBadge';

interface RecipesSectionProps {
  recipes: Recipe[];
  onAddRecipeIngredients: (
    items: { product: Product; quantity: number }[]
  ) => void;
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
}

export function RecipesSection({
  recipes,
  onAddRecipeIngredients,
  onSelectProduct,
  onOpenCart,
}: RecipesSectionProps) {
  // Store deselected ingredient keys as `${recipeId}::${productId}` so all ingredients start selected
  const [deselectedKeys, setDeselectedKeys] = useState<Record<string, boolean>>(
    {}
  );
  const [expandedStepsId, setExpandedStepsId] = useState<string | null>(null);
  const [addedRecipeId, setAddedRecipeId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  if (recipes.length === 0) return null;

  const isIngredientSelected = (recipeId: string, productId: string) =>
    !deselectedKeys[`${recipeId}::${productId}`];

  const toggleIngredient = (recipeId: string, productId: string) => {
    const key = `${recipeId}::${productId}`;
    setDeselectedKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleAddRecipe = (recipe: Recipe) => {
    const selectedItems = recipe.ingredients
      .filter((ing) => isIngredientSelected(recipe.id, ing.productId))
      .map((ing) => ({ product: ing.product, quantity: ing.quantity }));

    if (selectedItems.length === 0) return;

    onAddRecipeIngredients(selectedItems);
    setAddedRecipeId(recipe.id);
    window.setTimeout(() => {
      setAddedRecipeId((prev) => (prev === recipe.id ? null : prev));
    }, 3500);
  };

  return (
    <section
      id="recipes"
      className="py-14 lg:py-16 bg-[#F4F6F9] dark:bg-[#0B1017] transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[var(--brand-ink)] mb-2">
            الطبخات ومحتوياتها
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white"
            style={{ textWrap: 'balance' }}
          >
            اختر الطبخة وأضف جميع مكوناتها إلى السلة رأساً
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2">
            وصفات منزلية سريعة مربوطة مباشرة بأصناف المتجر؛ حدّد ما ينقصك من المكونات وأضفها دفعة واحدة بضغطة زر.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {recipes.map((recipe) => {
            const selectedIngredients = recipe.ingredients.filter((ing) =>
              isIngredientSelected(recipe.id, ing.productId)
            );
            const selectedTotal = selectedIngredients.reduce(
              (sum, ing) => sum + ing.product.price * ing.quantity,
              0
            );
            const selectedOriginalTotal = selectedIngredients.reduce(
              (sum, ing) =>
                sum +
                (ing.product.originalPrice ?? ing.product.price) * ing.quantity,
              0
            );
            const selectedSavings = Math.max(
              0,
              selectedOriginalTotal - selectedTotal
            );
            const justAdded = addedRecipeId === recipe.id;
            const stepsOpen = expandedStepsId === recipe.id;
            const imageFailed = failedImages[recipe.id];

            return (
              <article
                key={recipe.id}
                className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Recipe Header Photo */}
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#EEF1F4] dark:bg-[#1B2536] border-b border-slate-100 dark:border-white/10">
                    {!imageFailed ? (
                      <img
                        src={recipe.image}
                        alt={recipe.title}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() =>
                          setFailedImages((prev) => ({
                            ...prev,
                            [recipe.id]: true,
                          }))
                        }
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-400 dark:text-slate-500">
                        <UtensilsCrossed
                          className="w-10 h-10 mb-2"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium">
                          {recipe.title}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Recipe Metadata + Title + Description */}
                  <div className="p-6 pb-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-1.5 flex-wrap tabular-nums">
                      <span>{recipe.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>وقت التحضير {recipe.prepTime}</span>
                      <span aria-hidden="true">·</span>
                      <span>تكفي {recipe.servings} أشخاص</span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-1.5 leading-snug">
                      {recipe.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {recipe.subtitle}
                    </p>
                  </div>

                  {/* Ingredients Checklist */}
                  <div className="px-6 pb-4">
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-white/10">
                      <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                        محتويات الطبخة ({selectedIngredients.length} من{' '}
                        {recipe.ingredients.length} مكونات)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedStepsId(stepsOpen ? null : recipe.id)
                        }
                        aria-expanded={stepsOpen}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-ink)] hover:underline cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <ChefHat className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>طريقة التحضير</span>
                        {stepsOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </div>

                    {stepsOpen && (
                      <ol className="my-3 space-y-2 text-xs text-slate-700 dark:text-slate-300 bg-[#F4F6F9] dark:bg-[#0F1520] border border-slate-200 dark:border-white/10 rounded-xl p-3.5">
                        {recipe.steps.map((stepText, idx) => (
                          <li key={stepText} className="flex items-start gap-2">
                            <span className="font-mono font-bold text-[var(--brand-ink)] tabular-nums shrink-0">
                              {idx + 1}.
                            </span>
                            <span className="leading-relaxed">{stepText}</span>
                          </li>
                        ))}
                      </ol>
                    )}

                    <ul className="divide-y divide-slate-100 dark:divide-white/10">
                      {recipe.ingredients.map((ing) => {
                        const checked = isIngredientSelected(
                          recipe.id,
                          ing.productId
                        );
                        const unitSavings =
                          ing.product.originalPrice &&
                          ing.product.originalPrice > ing.product.price
                            ? (ing.product.originalPrice - ing.product.price) *
                              ing.quantity
                            : 0;

                        return (
                          <li
                            key={ing.productId}
                            className={`py-2.5 flex items-center gap-3 transition-opacity ${
                              checked ? 'opacity-100' : 'opacity-50'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() =>
                                toggleIngredient(recipe.id, ing.productId)
                              }
                              aria-label={`تضمين ${ing.product.name} في الطلب`}
                              className="w-4 h-4 rounded accent-[var(--brand)] cursor-pointer shrink-0"
                            />

                            <button
                              type="button"
                              onClick={() => onSelectProduct(ing.product)}
                              className="w-11 h-11 rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 shrink-0 cursor-pointer"
                              aria-label={`معاينة ${ing.product.name}`}
                            >
                              <ProductVisual
                                image={ing.product.image}
                                svgMotif={ing.product.svgMotif}
                                alt={ing.product.name}
                                className="w-full h-full"
                              />
                            </button>

                            <div className="flex-1 min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectProduct(ing.product)}
                                className="text-right text-xs font-semibold text-slate-900 dark:text-white hover:text-[var(--brand-ink)] transition-colors line-clamp-1 cursor-pointer block w-full"
                              >
                                {ing.product.name}
                              </button>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                                {ing.roleNote} · الكمية: ×{ing.quantity}
                              </p>
                            </div>

                            <div className="text-left shrink-0">
                              <span className="text-xs font-bold text-slate-900 dark:text-white tabular-nums block">
                                {formatCurrency(
                                  ing.product.price * ing.quantity
                                )}
                              </span>
                              {unitSavings > 0 && (
                                <SavingsBadge
                                  amount={unitSavings}
                                  variant="inline"
                                />
                              )}
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Direct-to-Cart Footer */}
                <div className="px-6 py-4 bg-[#F4F6F9] dark:bg-[#0F1520] border-t border-slate-200 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      إجمالي المكونات المحددة
                    </p>
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                        {formatCurrency(selectedTotal)}
                      </span>
                      {selectedSavings > 0 && (
                        <SavingsBadge amount={selectedSavings} />
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {justAdded && (
                      <button
                        type="button"
                        onClick={onOpenCart}
                        className="h-10 px-3.5 rounded-xl border border-[var(--brand)] text-[var(--brand-ink)] text-xs font-semibold hover:bg-[var(--brand-soft)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        عرض السلة
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={selectedIngredients.length === 0}
                      onClick={() => handleAddRecipe(recipe)}
                      className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                        justAdded
                          ? 'bg-[var(--hero-bg)] dark:bg-[var(--hero-cta)] dark:text-[var(--hero-cta-ink)] text-white'
                          : 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-4 h-4" aria-hidden="true" />
                          <span>تمت إضافة المكونات للسلة</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                          <span>أضف المكونات للسلة رأساً</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
