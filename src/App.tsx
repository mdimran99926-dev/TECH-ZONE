import { useEffect, useState } from 'react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutView } from './components/CheckoutView';
import { PikachuMascot } from './components/PikachuMascot';
import { FloatingQuickActions } from './components/FloatingQuickActions';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { ProductModal } from './components/ProductModal';
import { StorefrontView } from './components/StorefrontView';
import { TrackOrderView } from './components/TrackOrderView';
import { WishlistModal } from './components/WishlistModal';
import {
  INITIAL_CUSTOMERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from './data/initialData';
import {
  AppView,
  CartItem,
  Customer,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  StoreBrand,
} from './types';

const STORAGE_KEYS = {
  products: 'tz_fz_products_v2',
  orders: 'tz_fz_orders_v1',
  cart: 'tz_fz_cart_v1',
  wishlist: 'tz_fz_wishlist_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadProductsWithCatalogUpgrade(): Product[] {
  const v2 = readStorage<Product[] | null>(STORAGE_KEYS.products, null);
  if (v2 && v2.length > 0) return v2;

  const v1 = readStorage<Product[] | null>('tz_fz_products_v1', null);
  if (v1 && v1.length > 0) {
    const builtinIds = new Set(INITIAL_PRODUCTS.map((p) => p.id));
    const customAdded = v1.filter((p) => !builtinIds.has(p.id));
    return [...customAdded, ...INITIAL_PRODUCTS];
  }
  return INITIAL_PRODUCTS;
}

export default function App() {
  const [activeBrand, setActiveBrand] = useState<StoreBrand>('techzone');
  const [activeView, setActiveView] = useState<AppView>('storefront');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showAnnouncement, setShowAnnouncement] = useState(true);

  const [products, setProducts] = useState<Product[]>(loadProductsWithCatalogUpgrade);
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage<Order[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS);

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [
      {
        productId: 'fz-1',
        name: 'Floral Dress for Women',
        brand: 'fashionzone',
        price: 1499,
        originalPrice: 2100,
        quantity: 1,
        selectedColor: 'Blush Pink',
        selectedSize: 'M',
        visualKind: 'photo',
        imageUrl: 'assets/images/product_floral_dress_1796908453989.jpg',
      },
    ])
  );
  const [wishlistIds, setWishlistIds] = useState<string[]>(() =>
    readStorage<string[]>(STORAGE_KEYS.wishlist, ['tz-1', 'fz-1'])
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [directCheckoutItems, setDirectCheckoutItems] = useState<CartItem[] | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // ignore storage errors
    }
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlistIds));
    } catch {
      // ignore storage errors
    }
  }, [wishlistIds]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleChangeBrand = (brand: StoreBrand) => {
    setActiveBrand(brand);
    setSelectedCategory('All');
    setSearchQuery('');
  };

  const handleToggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleAddToCart = (product: Product, color?: string, size?: string) => {
    const chosenColor = color ?? product.variants.colors?.[0];
    const chosenSize = size ?? product.variants.sizes?.[0];

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          item.selectedColor === chosenColor &&
          item.selectedSize === chosenSize
      );
      if (idx > -1) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          brand: product.brand,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity: 1,
          selectedColor: chosenColor,
          selectedSize: chosenSize,
          visualKind: product.visualKind,
          imageUrl: product.imageUrl,
        },
      ];
    });

    setIsCartOpen(true);
    showToast(`${product.name} added to cart`);
  };

  const handleOrderNow = (product: Product, color?: string, size?: string) => {
    const chosenColor = color ?? product.variants.colors?.[0];
    const chosenSize = size ?? product.variants.sizes?.[0];

    setDirectCheckoutItems([
      {
        productId: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: 1,
        selectedColor: chosenColor,
        selectedSize: chosenSize,
        visualKind: product.visualKind,
        imageUrl: product.imageUrl,
      },
    ]);

    setIsCartOpen(false);
    setActiveView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateView = (view: AppView) => {
    setDirectCheckoutItems(null);
    setActiveView(view);
  };

  const handleUpdateCartQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleUpdateDirectQty = (index: number, delta: number) => {
    setDirectCheckoutItems((prev) =>
      prev
        ? prev
            .map((item, idx) =>
              idx === index ? { ...item, quantity: item.quantity + delta } : item
            )
            .filter((item) => item.quantity > 0)
        : null
    );
  };

  const handleRemoveDirectItem = (index: number) => {
    setDirectCheckoutItems((prev) =>
      prev ? prev.filter((_, idx) => idx !== index) : null
    );
  };

  const createOrderRecord = (
    orderItems: CartItem[],
    orderInput: {
      customerName: string;
      customerPhone: string;
      deliveryAddress: string;
      city: string;
      paymentMethod: PaymentMethod;
      paymentReference?: string;
      shippingFee: number;
      discount: number;
      subtotal: number;
      total: number;
    }
  ): Order => {
    const prefix = activeBrand === 'techzone' ? 'TZ' : 'FZ';
    const nextNum = 10049 + orders.length;
    const newOrder: Order = {
      id: `${prefix}-${nextNum}`,
      brand: activeBrand,
      customerName: orderInput.customerName,
      customerPhone: orderInput.customerPhone,
      deliveryAddress: orderInput.deliveryAddress,
      city: orderInput.city,
      items: orderItems.map((c) => ({
        productId: c.productId,
        name: c.name,
        quantity: c.quantity,
        price: c.price,
        selectedColor: c.selectedColor,
        selectedSize: c.selectedSize,
        visualKind: c.visualKind,
        imageUrl: c.imageUrl,
      })),
      subtotal: orderInput.subtotal,
      shippingFee: orderInput.shippingFee,
      discount: orderInput.discount,
      total: orderInput.total,
      paymentMethod: orderInput.paymentMethod,
      paymentReference: orderInput.paymentReference,
      status: 'Processing',
      createdAt: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);
    setCustomers((prev) => [
      {
        id: `cust-${Date.now()}`,
        name: orderInput.customerName,
        email: `${orderInput.customerName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        phone: orderInput.customerPhone,
        city: orderInput.city,
        ordersCount: 1,
        totalSpent: orderInput.total,
        joinedAt: new Date().toISOString().slice(0, 10),
      },
      ...prev,
    ]);
    return newOrder;
  };

  const handlePlaceOrder = (orderInput: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    city: string;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    shippingFee: number;
    discount: number;
    subtotal: number;
    total: number;
  }): Order => {
    const activeItems = directCheckoutItems ?? cart;
    const newOrder = createOrderRecord(activeItems, orderInput);
    if (directCheckoutItems !== null) {
      setDirectCheckoutItems(null);
    } else {
      setCart([]);
    }
    return newOrder;
  };

  const handleOrderAllFromCart = (orderInput: {
    customerName: string;
    customerPhone: string;
    deliveryAddress: string;
    city: string;
    paymentMethod: PaymentMethod;
    paymentReference?: string;
    shippingFee: number;
    discount: number;
    subtotal: number;
    total: number;
  }): Order => {
    const newOrder = createOrderRecord(cart, orderInput);
    setCart([]);
    setDirectCheckoutItems(null);
    showToast(`Order #${newOrder.id} placed for all cart items`);
    return newOrder;
  };

  const handleAddProduct = (newProd: Omit<Product, 'id' | 'soldCount' | 'rating'>) => {
    const created: Product = {
      ...newProd,
      id: `custom-${Date.now()}`,
      soldCount: 0,
      rating: 4.8,
    };
    setProducts((prev) => [created, ...prev]);
    showToast(`${created.name} added to catalog`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Product removed from catalog');
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    showToast(`Order #${orderId} updated to ${status}`);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  if (activeView === 'admin') {
    return (
      <>
        <AdminDashboardView
          products={products}
          orders={orders}
          customers={customers}
          onAddProduct={handleAddProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onBackToStore={() => setActiveView('storefront')}
        />
        {toastMessage && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg">
            {toastMessage}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 pb-24 md:pb-0">
      <Header
        activeBrand={activeBrand}
        onChangeBrand={handleChangeBrand}
        activeView={activeView}
        onChangeView={handleNavigateView}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        showAnnouncement={showAnnouncement}
        onDismissAnnouncement={() => setShowAnnouncement(false)}
      />

      <div className="flex-1">
        {activeView === 'storefront' && (
          <StorefrontView
            activeBrand={activeBrand}
            onChangeBrand={handleChangeBrand}
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onClearFilters={() => {
              setSelectedCategory('All');
              setSearchQuery('');
            }}
            wishlistIds={wishlistIds}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={(p) => handleAddToCart(p)}
            onOrderNow={(p) => handleOrderNow(p)}
            onQuickView={(p) => setQuickViewProduct(p)}
          />
        )}

        {activeView === 'checkout' && (
          <CheckoutView
            activeBrand={activeBrand}
            items={directCheckoutItems ?? cart}
            onUpdateQty={directCheckoutItems !== null ? handleUpdateDirectQty : handleUpdateCartQty}
            onRemoveItem={directCheckoutItems !== null ? handleRemoveDirectItem : handleRemoveCartItem}
            onBackToStore={() => handleNavigateView('storefront')}
            onPlaceOrder={handlePlaceOrder}
            onTrackOrder={(orderId) => {
              setTrackedOrderId(orderId);
              handleNavigateView('track_order');
            }}
            onOpenAdmin={() => handleNavigateView('admin')}
          />
        )}

        {activeView === 'track_order' && (
          <TrackOrderView
            orders={orders}
            initialOrderId={trackedOrderId}
            onBackToStore={() => setActiveView('storefront')}
          />
        )}
      </div>

      {/* Clean Footer */}
      <footer className="bg-white border-t border-slate-200 mt-12">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-sm text-slate-900">
              {activeBrand === 'techzone' ? 'TechZone' : 'FashionZone'}
            </span>
            <span>·</span>
            <span>Smart Tech &amp; Modern Apparel Storefront</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('storefront')}
              className="hover:text-slate-900 transition-colors"
            >
              Shop
            </button>
            <button
              type="button"
              onClick={() => setActiveView('track_order')}
              className="hover:text-slate-900 transition-colors"
            >
              Track Order
            </button>
            <button
              type="button"
              onClick={() => handleNavigateView('checkout')}
              className="hover:text-slate-900 transition-colors"
            >
              Checkout
            </button>
            <button
              type="button"
              onClick={() => handleNavigateView('admin')}
              className="hover:text-violet-700 font-semibold transition-colors"
            >
              Admin Dashboard
            </button>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          handleNavigateView('checkout');
        }}
        onOrderAllFromCart={handleOrderAllFromCart}
        onTrackOrder={(orderId) => {
          setTrackedOrderId(orderId);
          handleNavigateView('track_order');
        }}
      />

      <WishlistModal
        isOpen={isWishlistOpen}
        onClose={() => setIsWishlistOpen(false)}
        products={products}
        wishlistIds={wishlistIds}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      <ProductModal
        key={quickViewProduct?.id ?? 'none'}
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
        isWishlisted={quickViewProduct ? wishlistIds.includes(quickViewProduct.id) : false}
        onToggleWishlist={handleToggleWishlist}
        onAddToCart={handleAddToCart}
        onOrderNow={handleOrderNow}
      />

      <MobileBottomNav
        activeBrand={activeBrand}
        onChangeBrand={handleChangeBrand}
        activeView={activeView}
        onChangeView={handleNavigateView}
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
        products={products}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onQuickView={(p) => setQuickViewProduct(p)}
        onAddToCart={(p) => handleAddToCart(p)}
      />

      {activeView === 'storefront' && (
        <PikachuMascot
          products={products}
          onInspectProduct={(p) => setQuickViewProduct(p)}
        />
      )}

      <FloatingQuickActions activeBrand={activeBrand} onNotify={showToast} />

      {toastMessage && (
        <div className="fixed bottom-24 left-4 md:left-auto md:right-24 md:bottom-6 z-50 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg">
          {toastMessage}
        </div>
      )}
    </div>
  );
}
