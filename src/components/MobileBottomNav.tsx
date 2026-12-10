import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  ChevronRight,
  Heart,
  Home,
  LayoutDashboard,
  Menu,
  PackageCheck,
  Search,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { STORE_CATEGORIES, formatBDT } from '../data/initialData';
import { AppView, Product, StoreBrand } from '../types';
import { ProductVisual } from './ProductVisual';

type MobileTabId = 'home' | 'menu' | 'cart' | 'search' | 'account';
type ActiveSheet = 'menu' | 'search' | 'account' | null;

interface MobileBottomNavProps {
  activeBrand: StoreBrand;
  onChangeBrand: (brand: StoreBrand) => void;
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  selectedCategory: string;
  onSelectCategory: (cat: string) => void;
  products: Product[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  wishlistCount: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function MobileBottomNav({
  activeBrand,
  onChangeBrand,
  activeView,
  onChangeView,
  selectedCategory,
  onSelectCategory,
  products,
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  onOpenCart,
  onOpenWishlist,
  onQuickView,
  onAddToCart,
}: MobileBottomNavProps) {
  const [openSheet, setOpenSheet] = useState<ActiveSheet>(null);
  const [lastTapped, setLastTapped] = useState<MobileTabId>('home');

  const activeTab: MobileTabId = openSheet
    ? openSheet
    : activeView === 'storefront'
      ? 'home'
      : activeView === 'checkout'
        ? 'cart'
        : 'account';

  const brandCategories = STORE_CATEGORIES.filter((c) => c.brand === activeBrand);

  const quickSearchResults = searchQuery.trim()
    ? products
        .filter((p) => {
          const q = searchQuery.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q)
          );
        })
        .slice(0, 6)
    : products.filter((p) => p.brand === activeBrand).slice(0, 4);

  const handleHomeTap = () => {
    setLastTapped('home');
    setOpenSheet(null);
    onChangeView('storefront');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMenuTap = () => {
    setLastTapped('menu');
    setOpenSheet((prev) => (prev === 'menu' ? null : 'menu'));
  };

  const handleCartTap = () => {
    setLastTapped('cart');
    setOpenSheet(null);
    onOpenCart();
  };

  const handleSearchTap = () => {
    setLastTapped('search');
    setOpenSheet((prev) => (prev === 'search' ? null : 'search'));
  };

  const handleAccountTap = () => {
    setLastTapped('account');
    setOpenSheet((prev) => (prev === 'account' ? null : 'account'));
  };

  return (
    <>
      {/* Animated Slide-up Sheets for Menu, Search, Account */}
      <AnimatePresence>
        {openSheet && (
          <motion.div
            key="mobile-sheet-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setOpenSheet(null)}
            className="md:hidden fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs flex items-end"
          >
            <motion.div
              key={openSheet}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white rounded-t-3xl border-t border-slate-200 shadow-2xl max-h-[82vh] flex flex-col pb-24"
            >
              {/* Drag Handle */}
              <div className="pt-3 pb-1 flex justify-center">
                <div className="w-10 h-1.5 rounded-full bg-slate-300" />
              </div>

              {/* MENU SHEET */}
              {openSheet === 'menu' && (
                <div className="px-5 py-3 space-y-5 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900">
                      Browse Store &amp; Categories
                    </h2>
                    <button
                      type="button"
                      onClick={() => setOpenSheet(null)}
                      aria-label="Close menu"
                      className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Storefront Switch */}
                  <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                    <button
                      type="button"
                      onClick={() => onChangeBrand('techzone')}
                      className={`h-10 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        activeBrand === 'techzone'
                          ? 'bg-violet-700 text-white shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      TechZone
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeBrand('fashionzone')}
                      className={`h-10 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        activeBrand === 'fashionzone'
                          ? 'bg-violet-700 text-white shadow-sm'
                          : 'text-slate-600'
                      }`}
                    >
                      <ShoppingBag className="w-3.5 h-3.5" />
                      FashionZone
                    </button>
                  </div>

                  {/* Categories Grid */}
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-500">Categories</p>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectCategory('All');
                          onChangeView('storefront');
                          setOpenSheet(null);
                        }}
                        className={`h-11 px-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                          selectedCategory === 'All'
                            ? 'border-violet-600 bg-violet-50 text-violet-800'
                            : 'border-slate-200 bg-white text-slate-700'
                        }`}
                      >
                        <span>All Products</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                      </button>

                      {brandCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            onSelectCategory(cat.id);
                            onChangeView('storefront');
                            setOpenSheet(null);
                            setTimeout(() => {
                              document
                                .getElementById('trending-products')
                                ?.scrollIntoView({ behavior: 'smooth' });
                            }, 80);
                          }}
                          className={`h-11 px-3.5 rounded-xl border text-left text-xs font-semibold flex items-center justify-between ${
                            selectedCategory === cat.id
                              ? 'border-violet-600 bg-violet-50 text-violet-800'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <span className="truncate">{cat.label}</span>
                          <ChevronRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SEARCH SHEET */}
              {openSheet === 'search' && (
                <div className="px-5 py-3 space-y-4 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900">
                      Search Products
                    </h2>
                    <button
                      type="button"
                      onClick={() => setOpenSheet(null)}
                      aria-label="Close search"
                      className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="search"
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => onSearchChange(e.target.value)}
                      placeholder="Search phones, watches, dresses, shoes..."
                      className="w-full h-11 pl-10 pr-10 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-violet-600"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => onSearchChange('')}
                        aria-label="Clear search"
                        className="absolute right-3 top-3 text-slate-400 hover:text-slate-700"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-500">
                      {searchQuery.trim() ? 'Matching Results' : 'Popular Right Now'}
                    </p>
                    {quickSearchResults.length === 0 ? (
                      <p className="text-sm text-slate-500 py-6 text-center">
                        No products match "{searchQuery}"
                      </p>
                    ) : (
                      quickSearchResults.map((product) => (
                        <div
                          key={product.id}
                          className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-200 bg-white"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenSheet(null);
                              onQuickView(product);
                            }}
                            className="w-14 h-12 rounded-lg overflow-hidden bg-slate-100 shrink-0"
                          >
                            <ProductVisual
                              visualKind={product.visualKind}
                              imageUrl={product.imageUrl}
                              alt={product.name}
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOpenSheet(null);
                              onQuickView(product);
                            }}
                            className="flex-1 min-w-0 text-left"
                          >
                            <p className="font-display font-semibold text-sm text-slate-900 truncate">
                              {product.name}
                            </p>
                            <p className="font-mono tabular-nums font-bold text-xs text-violet-700">
                              {formatBDT(product.price)}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onAddToCart(product);
                              setOpenSheet(null);
                            }}
                            className="h-9 px-3 rounded-lg bg-violet-700 text-white text-xs font-semibold shrink-0"
                          >
                            Add
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ACCOUNT SHEET */}
              {openSheet === 'account' && (
                <div className="px-5 py-3 space-y-4 overflow-y-auto">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-full bg-violet-700 text-white font-display font-bold text-sm flex items-center justify-center">
                        UZ
                      </div>
                      <div>
                        <p className="font-display font-bold text-base text-slate-900">
                          My Account
                        </p>
                        <p className="text-xs text-slate-500">
                          Orders, Wishlist &amp; Store Admin
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenSheet(null)}
                      aria-label="Close account sheet"
                      className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpenSheet(null);
                        onChangeView('track_order');
                      }}
                      className="w-full h-14 px-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-sm font-semibold text-slate-800"
                    >
                      <span className="flex items-center gap-3">
                        <PackageCheck className="w-5 h-5 text-violet-700" />
                        Track My Order
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOpenSheet(null);
                        onOpenWishlist();
                      }}
                      className="w-full h-14 px-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-sm font-semibold text-slate-800"
                    >
                      <span className="flex items-center gap-3">
                        <Heart className="w-5 h-5 text-rose-600" />
                        Saved Wishlist
                      </span>
                      <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-700">
                        {wishlistCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOpenSheet(null);
                        onChangeView('checkout');
                      }}
                      className="w-full h-14 px-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between text-sm font-semibold text-slate-800"
                    >
                      <span className="flex items-center gap-3">
                        <ShoppingBag className="w-5 h-5 text-violet-700" />
                        Go to Checkout
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setOpenSheet(null);
                        onChangeView('admin');
                      }}
                      className="w-full h-14 px-4 rounded-xl bg-gradient-to-r from-violet-700 to-indigo-700 text-white flex items-center justify-between text-sm font-semibold shadow-sm"
                    >
                      <span className="flex items-center gap-3">
                        <LayoutDashboard className="w-5 h-5" />
                        Open Admin Dashboard
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Phone Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-[0_-6px_24px_rgba(15,23,42,0.08)]"
      >
        <div className="grid grid-cols-5 items-end max-w-md mx-auto px-1.5 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
          {/* 1. Home */}
          <MobileTabButton
            id="home"
            label="Home"
            isActive={activeTab === 'home'}
            justTapped={lastTapped === 'home'}
            onClick={handleHomeTap}
            icon={<Home className="w-5 h-5" />}
          />

          {/* 2. Menu */}
          <MobileTabButton
            id="menu"
            label="Menu"
            isActive={activeTab === 'menu'}
            justTapped={lastTapped === 'menu'}
            onClick={handleMenuTap}
            icon={<Menu className="w-5 h-5" />}
          />

          {/* 3. Elevated Center Cart */}
          <div className="flex flex-col items-center justify-end -mt-3 pb-1">
            <motion.button
              type="button"
              onClick={handleCartTap}
              aria-label="Open Cart"
              whileTap={{ scale: 0.86, rotate: -6 }}
              animate={{
                scale: activeTab === 'cart' ? 1.06 : 1,
              }}
              transition={{ type: 'spring', stiffness: 460, damping: 18 }}
              className="relative w-12 h-12 rounded-xl bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-700 text-white shadow-md shadow-violet-700/30 ring-4 ring-white flex items-center justify-center focus-visible:outline-none focus-visible:ring-violet-600"
            >
              <ShoppingCart className="w-5 h-5" />
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 550, damping: 20 }}
                  className="absolute -top-1.5 -right-1.5 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-600 text-white font-mono tabular-nums text-[10px] font-bold flex items-center justify-center ring-2 ring-white"
                >
                  {cartCount}
                </motion.span>
              </AnimatePresence>
            </motion.button>
            <span
              className={`text-[11px] font-semibold mt-0.5 tracking-tight ${
                activeTab === 'cart' ? 'text-violet-700' : 'text-slate-600'
              }`}
            >
              Cart
            </span>
          </div>

          {/* 4. Search */}
          <MobileTabButton
            id="search"
            label="Search"
            isActive={activeTab === 'search'}
            justTapped={lastTapped === 'search'}
            onClick={handleSearchTap}
            icon={<Search className="w-5 h-5" />}
          />

          {/* 5. Account */}
          <MobileTabButton
            id="account"
            label="Account"
            isActive={activeTab === 'account'}
            justTapped={lastTapped === 'account'}
            onClick={handleAccountTap}
            icon={<User className="w-5 h-5" />}
          />
        </div>
      </nav>
    </>
  );
}

interface MobileTabButtonProps {
  id: MobileTabId;
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  justTapped: boolean;
  onClick: () => void;
}

function MobileTabButton({
  label,
  icon,
  isActive,
  justTapped,
  onClick,
}: MobileTabButtonProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.85 }}
      transition={{ type: 'spring', stiffness: 500, damping: 24 }}
      className="relative min-h-[50px] pb-1.5 flex flex-col items-center justify-center gap-0.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600"
    >
      <motion.span
        animate={{
          y: isActive ? -2 : 0,
          scale: isActive ? 1.12 : 1,
        }}
        transition={{ type: 'spring', stiffness: 460, damping: 18 }}
        className={isActive ? 'text-violet-700' : 'text-slate-500'}
      >
        {icon}
      </motion.span>

      <span
        className={`text-[11px] tracking-tight transition-colors ${
          isActive ? 'font-bold text-violet-700' : 'font-medium text-slate-600'
        }`}
      >
        {label}
      </span>

      {isActive && (
        <motion.span
          layoutId="mobileNavActivePill"
          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
          className="absolute bottom-0 w-7 h-1 rounded-full bg-violet-700"
        />
      )}
    </motion.button>
  );
}
