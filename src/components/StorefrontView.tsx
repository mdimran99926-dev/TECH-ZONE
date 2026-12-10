import {
  ArrowRight,
  Camera,
  ChevronLeft,
  ChevronRight,
  Footprints,
  Gamepad2,
  Gift,
  Glasses,
  Headphones,
  Heart,
  Laptop,
  LayoutGrid,
  Percent,
  ShieldCheck,
  Shirt,
  ShoppingBag,
  Smartphone,
  Speaker,
  Star,
  Truck,
  Watch,
} from 'lucide-react';
import { HERO_ASSETS, STORE_CATEGORIES, formatBDT } from '../data/initialData';
import { Product, StoreBrand } from '../types';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  activeBrand: StoreBrand;
  onChangeBrand: (brand: StoreBrand) => void;
  products: Product[];
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  searchQuery: string;
  onClearFilters: () => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onOrderNow: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

const TRUST_FEATURES = [
  {
    icon: Truck,
    title: 'Fast Delivery',
    subtitle: 'Across Bangladesh',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment',
    subtitle: 'bKash, Nagad & Card',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    subtitle: 'Always Here to Help',
  },
  {
    icon: Percent,
    title: 'Best Deals',
    subtitle: 'Verified Discounts',
  },
  {
    icon: Gift,
    title: 'Gift Option',
    subtitle: 'For Your Loved Ones',
  },
];

function CategoryIcon({ iconKey }: { iconKey: string }) {
  const cls = 'w-5 h-5 text-violet-700';
  switch (iconKey) {
    case 'smartphone':
      return <Smartphone className={cls} />;
    case 'laptop':
      return <Laptop className={cls} />;
    case 'watch':
      return <Watch className={cls} />;
    case 'earphones':
      return <Headphones className={cls} />;
    case 'gaming':
      return <Gamepad2 className={cls} />;
    case 'camera':
      return <Camera className={cls} />;
    case 'speaker':
      return <Speaker className={cls} />;
    case 'shirt':
    case 'kids':
      return <Shirt className={cls} />;
    case 'shoes':
      return <Footprints className={cls} />;
    case 'bag':
      return <ShoppingBag className={cls} />;
    case 'glasses':
      return <Glasses className={cls} />;
    default:
      return <LayoutGrid className={cls} />;
  }
}

export function StorefrontView({
  activeBrand,
  onChangeBrand,
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onClearFilters,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
  onQuickView,
}: StorefrontViewProps) {
  const brandCategories = STORE_CATEGORIES.filter((c) => c.brand === activeBrand);

  const filteredProducts = products.filter((p) => {
    if (p.brand !== activeBrand) return false;
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const isTech = activeBrand === 'techzone';

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      {/* Hero Campaign Banner */}
      <section
        className={`relative rounded-2xl overflow-hidden border ${
          isTech
            ? 'bg-gradient-to-r from-[#0B1026] via-[#1E1448] to-[#110D2B] border-indigo-900/40 text-white'
            : 'bg-gradient-to-r from-[#F3E8FF] via-[#EDE9FE] to-[#DDD6FE] border-violet-200 text-slate-900'
        }`}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[340px] lg:min-h-[390px]">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center z-10">
            <p
              className={`text-xs font-semibold tracking-wide mb-3 ${
                isTech ? 'text-violet-300' : 'text-violet-700'
              }`}
            >
              {isTech ? 'Latest & Premium Collection' : 'New Season Arrivals · FashionZone'}
            </p>
            <h1
              className="font-display font-extrabold tracking-tight leading-[1.1] mb-4"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.25rem)',
                textWrap: 'balance',
              }}
            >
              {isTech ? (
                <>
                  Smart Gadgets for a{' '}
                  <span className="text-violet-400">Smarter</span> You
                </>
              ) : (
                <>
                  New Collection{' '}
                  <span className="text-violet-700">Fashion</span> for Everyone
                </>
              )}
            </h1>
            <p
              className={`text-sm sm:text-base max-w-lg leading-relaxed mb-6 ${
                isTech ? 'text-slate-300' : 'text-slate-600'
              }`}
            >
              {isTech
                ? 'Explore flagship smartphones, studio audio, and smart wearables with official warranty and same-day Dhaka dispatch.'
                : 'Trendy, comfortable, and affordable everyday styles tailored for men, women, and kids across Bangladesh.'}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('trending-products')?.scrollIntoView({ behavior: 'smooth' })
                }
                className="h-11 px-6 rounded-lg bg-violet-700 hover:bg-violet-600 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-sm"
              >
                Shop Now
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onChangeBrand(isTech ? 'fashionzone' : 'techzone')}
                className={`h-11 px-5 rounded-lg font-medium text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 border ${
                  isTech
                    ? 'border-white/20 bg-white/10 hover:bg-white/15 text-white'
                    : 'border-violet-300 bg-white/80 hover:bg-white text-violet-900'
                }`}
              >
                Explore {isTech ? 'FashionZone' : 'TechZone'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[240px] lg:min-h-full">
            <img
              src={isTech ? HERO_ASSETS.techzone : HERO_ASSETS.fashionzone}
              alt={isTech ? 'TechZone smart gadgets showcase' : 'FashionZone new seasonal collection'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center lg:absolute lg:inset-0"
            />
            {!isTech && (
              <div className="hidden sm:flex absolute top-6 right-6 w-24 h-24 rounded-2xl bg-violet-700 text-white flex-col items-center justify-center shadow-lg rotate-6">
                <span className="text-[11px] font-medium uppercase tracking-wider text-violet-200">
                  Flat
                </span>
                <span className="font-display font-extrabold text-2xl leading-none text-amber-300">
                  50%
                </span>
                <span className="text-xs font-bold">OFF</span>
              </div>
            )}
          </div>
        </div>

        {/* Hero Carousel Arrows to switch between TechZone & FashionZone */}
        <button
          type="button"
          onClick={() => onChangeBrand(isTech ? 'fashionzone' : 'techzone')}
          aria-label="Previous store campaign"
          className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/45 hover:bg-slate-900/70 text-white items-center justify-center backdrop-blur-sm transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onChangeBrand(isTech ? 'fashionzone' : 'techzone')}
          aria-label="Next store campaign"
          className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-slate-900/45 hover:bg-slate-900/70 text-white items-center justify-center backdrop-blur-sm transition-colors"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </section>

      {/* 5-Column Trust Feature Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 bg-white border border-slate-200 rounded-xl p-4">
        {TRUST_FEATURES.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="flex items-center gap-3 px-2 py-1">
              <div className="w-10 h-10 rounded-lg bg-violet-50 text-violet-700 flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                <p className="text-xs text-slate-500 truncate">{item.subtitle}</p>
              </div>
            </div>
          );
        })}
      </section>

      {/* Shop by Category */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
            Shop by Category
          </h2>
          {selectedCategory !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="text-sm font-semibold text-violet-700 hover:text-violet-800 whitespace-nowrap"
            >
              Show All Categories
            </button>
          )}
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-3">
          {brandCategories.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(active ? 'All' : cat.id)}
                className={`group p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-2.5 ${
                  active
                    ? 'bg-violet-50 border-violet-600 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-violet-300 hover:-translate-y-0.5'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-lg flex items-center justify-center transition-colors ${
                    active ? 'bg-violet-700 text-white [&>svg]:text-white' : 'bg-violet-50'
                  }`}
                >
                  <CategoryIcon iconKey={cat.iconKey} />
                </div>
                <span className="text-xs font-semibold text-slate-800 leading-tight line-clamp-1">
                  {cat.label}
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-2 ${
              selectedCategory === 'All'
                ? 'bg-violet-700 border-violet-700 text-white shadow-sm'
                : 'bg-violet-600 border-violet-600 text-white hover:bg-violet-700'
            }`}
          >
            <LayoutGrid className="w-6 h-6" />
            <span className="text-xs font-semibold whitespace-nowrap">View All</span>
          </button>
        </div>
      </section>

      {/* Trending Products Grid */}
      <section id="trending-products" className="space-y-5 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
              {selectedCategory === 'All' ? 'Trending Products' : selectedCategory}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Showing <span className="font-mono tabular-nums font-medium text-slate-700">{filteredProducts.length}</span>{' '}
              {isTech ? 'smart gadgets & electronics' : 'curated fashion items'}
            </p>
          </div>

          {(selectedCategory !== 'All' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={onClearFilters}
              className="px-4 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap"
            >
              Reset Filters
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="font-display font-semibold text-lg text-slate-900">
              No matching products found
            </p>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              Try clearing your search or switching to another category.
            </p>
            <button
              type="button"
              onClick={onClearFilters}
              className="px-5 py-2.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold"
            >
              View All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
            {filteredProducts.map((product) => {
              const isWishlisted = wishlistIds.includes(product.id);
              return (
                <article
                  key={product.id}
                  data-product-card={product.id}
                  data-product-name={product.name}
                  className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Image Container */}
                  <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => onQuickView(product)}
                      className="w-full h-full block text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-600"
                    >
                      <ProductVisual
                        visualKind={product.visualKind}
                        imageUrl={product.imageUrl}
                        alt={product.name}
                      />
                    </button>

                    {product.discountPercent ? (
                      <span className="absolute top-2 left-2 sm:top-3 sm:left-3 px-1.5 sm:px-2 py-0.5 rounded bg-rose-600 text-white font-mono tabular-nums text-[11px] sm:text-xs font-semibold">
                        -{product.discountPercent}%
                      </span>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product.id)}
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                      className={`absolute top-2 right-2 sm:top-3 sm:right-3 w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center border transition-colors ${
                        isWishlisted
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-white/90 border-slate-200 text-slate-600 hover:text-rose-600'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isWishlisted ? 'fill-rose-600' : ''}`} />
                    </button>
                  </div>

                  {/* Card Body */}
                  <div className="p-2.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5 sm:gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-1.5 text-[11px] sm:text-xs text-slate-500 mb-1">
                        <span className="truncate">{product.category}</span>
                        <span className="inline-flex items-center gap-0.5 sm:gap-1 font-mono tabular-nums text-slate-600 shrink-0">
                          <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-amber-400 text-amber-400" />
                          {product.rating.toFixed(1)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onQuickView(product)}
                        className="text-left font-display font-semibold text-sm sm:text-base text-slate-900 hover:text-violet-700 transition-colors line-clamp-1"
                      >
                        {product.name}
                      </button>

                      <div className="mt-1.5 sm:mt-2 flex items-baseline gap-1.5 sm:gap-2 flex-wrap">
                        <span className="font-mono tabular-nums font-bold text-sm sm:text-lg text-violet-700">
                          {formatBDT(product.price)}
                        </span>
                        {product.originalPrice && product.originalPrice > product.price && (
                          <span className="font-mono tabular-nums text-[11px] sm:text-xs text-slate-400 line-through">
                            {formatBDT(product.originalPrice)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <button
                        type="button"
                        data-order-now-btn={product.id}
                        onClick={() => onOrderNow(product)}
                        className="w-full h-9 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        Order Now
                      </button>
                      <button
                        type="button"
                        onClick={() => onAddToCart(product)}
                        className="w-full h-9 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-800 text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
