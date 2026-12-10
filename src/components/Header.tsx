import { Heart, LayoutDashboard, PackageCheck, Search, ShoppingCart, Sparkles, X } from 'lucide-react';
import { AppView, StoreBrand } from '../types';

interface HeaderProps {
  activeBrand: StoreBrand;
  onChangeBrand: (brand: StoreBrand) => void;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  showAnnouncement: boolean;
  onDismissAnnouncement: () => void;
}

export function Header({
  activeBrand,
  onChangeBrand,
  activeView,
  onChangeView,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  showAnnouncement,
  onDismissAnnouncement,
}: HeaderProps) {
  const brandName = activeBrand === 'techzone' ? 'TechZone' : 'FashionZone';

  return (
    <header className="relative md:sticky md:top-0 z-40 bg-white border-b border-slate-200">
      {showAnnouncement && (
        <div className="bg-violet-800 text-white text-xs h-9 px-4 flex items-center justify-between">
          <div className="max-w-[1440px] w-full mx-auto flex items-center justify-between gap-4">
            <p className="truncate font-medium">
              Free Shipping Across Bangladesh on Orders Over <span className="font-mono tabular-nums font-semibold">৳999</span> · Use code <span className="font-mono font-semibold underline decoration-violet-300">SAVE300</span> at checkout
            </p>
            <div className="flex items-center gap-4 shrink-0">
              <button
                type="button"
                onClick={() => onChangeView('track_order')}
                className="hover:text-violet-200 transition-colors whitespace-nowrap shrink-0 hidden sm:inline-flex items-center gap-1"
              >
                <PackageCheck className="w-3.5 h-3.5" />
                Track Order
              </button>
              <button
                type="button"
                onClick={onDismissAnnouncement}
                aria-label="Dismiss announcement"
                className="p-1 rounded hover:bg-violet-700 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main 3-Zone Top Bar */}
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('storefront')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 rounded-lg"
        >
          <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-700 to-indigo-700 text-white flex items-center justify-center font-display font-extrabold text-sm tracking-tight shadow-sm">
            {activeBrand === 'techzone' ? 'TZ' : 'FZ'}
          </span>
          <span className="font-display font-bold text-xl tracking-tight text-slate-900">
            {brandName}
          </span>
        </button>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <button
            type="button"
            onClick={() => onChangeView('storefront')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeView === 'storefront'
                ? 'border-violet-700 text-violet-700 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeView('storefront');
              setTimeout(() => {
                document.getElementById('trending-products')?.scrollIntoView({ behavior: 'smooth' });
              }, 60);
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:text-slate-900 transition-colors"
          >
            Trending Deals
          </button>
          <button
            type="button"
            onClick={() => onChangeView('track_order')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeView === 'track_order'
                ? 'border-violet-700 text-violet-700 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Track Order
          </button>
          <button
            type="button"
            onClick={() => onChangeView('checkout')}
            className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
              activeView === 'checkout'
                ? 'border-violet-700 text-violet-700 font-semibold'
                : 'border-transparent hover:text-slate-900'
            }`}
          >
            Checkout
          </button>
        </nav>

        {/* Zone 3: Primary Action & Store Controls */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label="Open wishlist"
            className="relative h-10 px-3 rounded-lg border border-slate-200 hover:border-violet-300 hover:bg-violet-50 text-slate-700 flex items-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Heart className="w-4 h-4 text-violet-700" />
            <span className="hidden lg:inline">Wishlist</span>
            <span className="font-mono tabular-nums text-xs font-semibold text-violet-700">
              {wishlistCount}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Open shopping cart"
            className="relative h-10 px-3.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Cart</span>
            <span className="px-1.5 py-0.5 rounded bg-violet-600 text-white font-mono tabular-nums text-xs font-semibold">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('admin')}
            className="h-10 px-3.5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white flex items-center gap-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <LayoutDashboard className="w-4 h-4" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </div>

      {/* Storefront Toolbar: Store Switcher & Live Search */}
      {activeView === 'storefront' && (
        <div className="border-t border-slate-100 bg-slate-50/80">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Store Switcher Segmented Control */}
            <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg self-start sm:self-auto shrink-0">
              <button
                type="button"
                onClick={() => onChangeBrand('techzone')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  activeBrand === 'techzone'
                    ? 'bg-violet-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                TechZone Gadgets
              </button>
              <button
                type="button"
                onClick={() => onChangeBrand('fashionzone')}
                className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5 ${
                  activeBrand === 'fashionzone'
                    ? 'bg-violet-700 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                FashionZone Apparel
              </button>
            </div>

            {/* Search Bar */}
            <div className="relative flex-1 max-w-xl">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={
                  activeBrand === 'techzone'
                    ? 'Search smartphones, smartwatches, earbuds, laptops...'
                    : 'Search dresses, polo shirts, hoodies, sneakers...'
                }
                className="w-full h-10 pl-4 pr-11 rounded-lg bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-violet-600 focus:ring-2 focus:ring-violet-600/15"
              />
              <span className="absolute right-1.5 top-1.5 w-7 h-7 rounded-md bg-violet-700 text-white flex items-center justify-center pointer-events-none">
                <Search className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
