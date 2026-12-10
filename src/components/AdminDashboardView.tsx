import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Crown,
  DollarSign,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Rocket,
  Search,
  ShoppingBag,
  Trash2,
  TrendingUp,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { SALES_SERIES_BY_RANGE, formatBDT } from '../data/initialData';
import { Customer, Order, OrderStatus, Product, StoreBrand } from '../types';
import { ProductVisual } from './ProductVisual';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'customers' | 'analytics';
type TimeRange = '7D' | '30D' | '90D' | '1Y';

interface AdminDashboardViewProps {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  onAddProduct: (product: Omit<Product, 'id' | 'soldCount' | 'rating'>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onBackToStore: () => void;
}

const STATUS_BADGE_STYLES: Record<OrderStatus, string> = {
  Pending: 'bg-amber-50 text-amber-800 border-amber-200',
  Processing: 'bg-sky-50 text-sky-800 border-sky-200',
  Shipped: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
};

function Sparkline({ color, points }: { color: string; points: string }) {
  return (
    <svg viewBox="0 0 100 36" className="w-24 h-9 overflow-visible shrink-0">
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}

export function AdminDashboardView({
  products,
  orders,
  customers,
  onAddProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onBackToStore,
}: AdminDashboardViewProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [adminSearch, setAdminSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);

  // Add Product modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBrand, setNewBrand] = useState<StoreBrand>('techzone');
  const [newCategory, setNewCategory] = useState('Smartphones');
  const [newPrice, setNewPrice] = useState('12990');
  const [newOriginalPrice, setNewOriginalPrice] = useState('15990');
  const [newStock, setNewStock] = useState('25');
  const [newDescription, setNewDescription] = useState('');

  const openOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;

  const extraOrders = Math.max(0, orders.length - 5);
  const extraRevenue = orders
    .slice(0, extraOrders)
    .reduce((sum, o) => sum + o.total, 0);

  const totalOrdersDisplay = 1248 + extraOrders;
  const totalRevenueDisplay = 486750 + extraRevenue;
  const totalCustomersDisplay = 8932 + extraOrders;
  const totalProductsDisplay = products.length;

  const chartData = SALES_SERIES_BY_RANGE[timeRange];
  const maxRevenue = useMemo(
    () => Math.max(...chartData.map((d) => d.revenue), 1),
    [chartData]
  );

  const topSellingProducts = useMemo(
    () => [...products].sort((a, b) => b.soldCount - a.soldCount).slice(0, 4),
    [products]
  );

  const maxSold = topSellingProducts[0]?.soldCount || 1;

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (orderStatusFilter !== 'All' && order.status !== orderStatusFilter) return false;
      if (adminSearch.trim()) {
        const q = adminSearch.toLowerCase();
        return (
          order.id.toLowerCase().includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.items.some((i) => i.name.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [orders, orderStatusFilter, adminSearch]);

  const filteredProducts = useMemo(() => {
    if (!adminSearch.trim()) return products;
    const q = adminSearch.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q)
    );
  }, [products, adminSearch]);

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const price = Math.max(100, Number(newPrice) || 999);
    const originalPrice = Math.max(price, Number(newOriginalPrice) || price);
    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : undefined;

    onAddProduct({
      brand: newBrand,
      name: newTitle.trim(),
      category: newCategory,
      price,
      originalPrice: originalPrice > price ? originalPrice : undefined,
      discountPercent,
      stock: Math.max(1, Number(newStock) || 10),
      description:
        newDescription.trim() ||
        'Newly added store catalog item with official quality guarantee.',
      variants: { colors: ['Standard'] },
      visualKind: newBrand === 'techzone' ? 'smartphone' : 'polo',
    });

    setNewTitle('');
    setNewDescription('');
    setShowAddModal(false);
  };

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard; badge?: number }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: openOrdersCount },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-700 to-indigo-700 text-white flex items-center justify-center font-display font-extrabold text-sm">
                TZ
              </span>
              <div>
                <p className="font-display font-bold text-base text-slate-900 leading-none">
                  TechZone
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">Store Admin</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full h-10 px-3.5 rounded-xl text-sm font-medium flex items-center justify-between transition-colors ${
                    active
                      ? 'bg-gradient-to-r from-violet-700 to-indigo-700 text-white font-semibold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full font-mono tabular-nums text-[11px] font-bold ${
                        active ? 'bg-white/20 text-white' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Pro Card & Store Link */}
        <div className="p-4 space-y-3 border-t border-slate-100">
          <div className="p-4 rounded-xl bg-violet-50 border border-violet-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-xs text-slate-900">
                <Crown className="w-4 h-4 text-amber-500" />
                Pro Plan
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-500">Valid till Dec 31, 2026</p>
            <button
              type="button"
              onClick={onBackToStore}
              className="w-full h-9 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Storefront
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-md">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-600"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="search"
                value={adminSearch}
                onChange={(e) => setAdminSearch(e.target.value)}
                placeholder="Search orders, products, customers..."
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:bg-white focus:border-violet-600"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToStore}
              className="h-9 px-3.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap hidden sm:inline-flex items-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Storefront
            </button>
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-violet-700 text-white font-display font-bold text-xs flex items-center justify-center">
                AD
              </div>
              <span className="text-sm font-semibold text-slate-800 hidden sm:inline">Admin</span>
            </div>
          </div>
        </header>

        {/* Active Tab Viewport */}
        <main className="p-4 sm:p-6 space-y-6 max-w-[1440px] w-full mx-auto">
          {activeTab === 'dashboard' && (
            <>
              {/* Title Row */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl text-slate-900">Dashboard</h1>
                  <p className="text-sm text-slate-500">
                    Welcome back, Admin. Here is live store performance across TechZone and FashionZone.
                  </p>
                </div>

                <div className="inline-flex items-center p-1 bg-white border border-slate-200 rounded-lg">
                  {(['7D', '30D', '90D', '1Y'] as TimeRange[]).map((range) => (
                    <button
                      key={range}
                      type="button"
                      onClick={() => setTimeRange(range)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                        timeRange === range
                          ? 'bg-violet-700 text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Pastel KPI Cards */}
              <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="rounded-2xl p-5 bg-gradient-to-br from-violet-50 to-purple-100/60 border border-violet-200/70 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-violet-700 text-white flex items-center justify-center">
                        <ShoppingBag className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-600">Total Orders</span>
                    </div>
                    <p className="font-mono tabular-nums font-bold text-2xl text-slate-900 pt-1">
                      {totalOrdersDisplay.toLocaleString()}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +12.5%
                    </p>
                  </div>
                  <Sparkline color="#6D28D9" points="0,30 20,24 40,26 60,16 80,19 100,6" />
                </div>

                <div className="rounded-2xl p-5 bg-gradient-to-br from-emerald-50 to-teal-100/60 border border-emerald-200/70 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                        <DollarSign className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-600">Total Revenue</span>
                    </div>
                    <p className="font-mono tabular-nums font-bold text-2xl text-slate-900 pt-1">
                      {formatBDT(totalRevenueDisplay)}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +18.2%
                    </p>
                  </div>
                  <Sparkline color="#059669" points="0,32 20,28 40,22 60,20 80,10 100,4" />
                </div>

                <div className="rounded-2xl p-5 bg-gradient-to-br from-sky-50 to-blue-100/60 border border-sky-200/70 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-sky-600 text-white flex items-center justify-center">
                        <Users className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-600">Total Customers</span>
                    </div>
                    <p className="font-mono tabular-nums font-bold text-2xl text-slate-900 pt-1">
                      {totalCustomersDisplay.toLocaleString()}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> +20.1%
                    </p>
                  </div>
                  <Sparkline color="#0284C7" points="0,28 20,26 40,18 60,21 80,12 100,5" />
                </div>

                <div className="rounded-2xl p-5 bg-gradient-to-br from-amber-50 to-orange-100/60 border border-amber-200/70 flex items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 rounded-lg bg-amber-600 text-white flex items-center justify-center">
                        <Package className="w-4 h-4" />
                      </span>
                      <span className="text-xs font-semibold text-slate-600">Catalog Products</span>
                    </div>
                    <p className="font-mono tabular-nums font-bold text-2xl text-slate-900 pt-1">
                      {totalProductsDisplay}
                    </p>
                    <p className="text-xs font-semibold text-emerald-700 inline-flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5" /> Live Inventory
                    </p>
                  </div>
                  <Sparkline color="#D97706" points="0,28 20,22 40,24 60,15 80,14 100,8" />
                </div>
              </section>

              {/* Middle Row: Sales Overview Chart + Recent Orders */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Sales Overview SVG Chart */}
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-display font-bold text-lg text-slate-900">
                        Sales Overview
                      </h2>
                      <p className="text-xs text-slate-500">
                        Revenue (bars) &amp; Order momentum ({timeRange})
                      </p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-sm bg-violet-700" />
                        Revenue
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                        Trend
                      </span>
                    </div>
                  </div>

                  {/* Interactive Bar + Line SVG */}
                  <div className="relative h-64 w-full pt-4">
                    <div className="grid h-full items-end gap-2 sm:gap-3 border-b border-slate-200 pb-6" style={{ gridTemplateColumns: `repeat(${chartData.length}, minmax(0, 1fr))` }}>
                      {chartData.map((point, idx) => {
                        const heightPct = Math.max(12, Math.round((point.revenue / maxRevenue) * 100));
                        const hovered = hoveredPointIdx === idx;
                        return (
                          <div
                            key={point.label}
                            onMouseEnter={() => setHoveredPointIdx(idx)}
                            onMouseLeave={() => setHoveredPointIdx(null)}
                            className="relative h-full flex flex-col justify-end items-center group cursor-pointer"
                          >
                            {hovered && (
                              <div className="absolute -top-2 z-20 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-mono tabular-nums whitespace-nowrap shadow-lg pointer-events-none">
                                {formatBDT(point.revenue)} · {point.orders} orders
                              </div>
                            )}
                            <div
                              className={`w-full max-w-[34px] rounded-t-lg transition-all duration-200 ${
                                hovered
                                  ? 'bg-gradient-to-t from-violet-800 to-violet-500'
                                  : 'bg-gradient-to-t from-violet-700 to-indigo-500/85'
                              }`}
                              style={{ height: `${heightPct}%` }}
                            />
                            <span className="absolute -bottom-6 text-[11px] text-slate-500 font-medium whitespace-nowrap">
                              {point.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Recent Orders */}
                <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-xs font-semibold text-violet-700 hover:text-violet-800"
                    >
                      View All →
                    </button>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {orders.slice(0, 5).map((order) => {
                      const leadItem = order.items[0];
                      return (
                        <div
                          key={order.id}
                          className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                              {leadItem && (
                                <ProductVisual
                                  visualKind={leadItem.visualKind}
                                  imageUrl={leadItem.imageUrl}
                                  alt={leadItem.name}
                                />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-display font-semibold text-sm text-slate-900 truncate">
                                {leadItem?.name ?? order.customerName}
                              </p>
                              <p className="text-xs text-slate-500 font-mono truncate">
                                #{order.id} · {order.customerName}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <span
                              className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${STATUS_BADGE_STYLES[order.status]}`}
                            >
                              {order.status}
                            </span>
                            <span className="font-mono tabular-nums font-bold text-sm text-slate-900">
                              {formatBDT(order.total)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              {/* Bottom Row: Top Selling Products + Grow Your Business */}
              <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display font-bold text-lg text-slate-900 inline-flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-amber-500" />
                      Top Selling Products
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-semibold text-violet-700 hover:text-violet-800"
                    >
                      Manage Catalog →
                    </button>
                  </div>

                  <div className="space-y-3.5">
                    {topSellingProducts.map((product, index) => {
                      const pct = Math.round((product.soldCount / maxSold) * 100);
                      return (
                        <div key={product.id} className="flex items-center gap-3.5">
                          <span className="w-5 font-mono text-xs font-bold text-slate-400">
                            {index + 1}
                          </span>
                          <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                            <ProductVisual
                              visualKind={product.visualKind}
                              imageUrl={product.imageUrl}
                              alt={product.name}
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="font-display font-semibold text-sm text-slate-900 truncate">
                                {product.name}
                              </p>
                              <span className="font-mono tabular-nums font-bold text-sm text-slate-900 shrink-0">
                                {formatBDT(product.price)}
                              </span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-gradient-to-r from-violet-700 to-indigo-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                                {product.soldCount} sold
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Growth Promo Banner */}
                <div className="lg:col-span-5 rounded-2xl p-6 bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800 text-white flex flex-col justify-between gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <h3 className="font-display font-bold text-xl leading-snug">
                        Grow Your Business with TechZone
                      </h3>
                      <p className="text-sm text-violet-100 leading-relaxed">
                        Launch flash promotions, add new gadgets or apparel SKUs, and manage nationwide deliveries in real time.
                      </p>
                    </div>
                    <div className="w-14 h-14 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                      <Rocket className="w-8 h-8 text-amber-300" />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('products');
                        setShowAddModal(true);
                      }}
                      className="h-10 px-5 rounded-lg bg-white text-violet-800 hover:bg-violet-50 font-semibold text-sm transition-colors"
                    >
                      Add New Product →
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Products Inventory Tab */}
          {activeTab === 'products' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl text-slate-900">
                    Products Inventory ({filteredProducts.length})
                  </h1>
                  <p className="text-sm text-slate-500">
                    Add or remove products here and see them update immediately on the storefront.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddModal(true)}
                  className="h-10 px-4 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Product
                </button>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-4">Product</th>
                        <th className="py-3 px-4">Store</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4 text-right">Price</th>
                        <th className="py-3 px-4 text-right">Stock</th>
                        <th className="py-3 px-4 text-right">Sold</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredProducts.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                                <ProductVisual
                                  visualKind={p.visualKind}
                                  imageUrl={p.imageUrl}
                                  alt={p.name}
                                />
                              </div>
                              <span className="font-display font-semibold text-slate-900">
                                {p.name}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-slate-600">
                            {p.brand === 'techzone' ? 'TechZone' : 'FashionZone'}
                          </td>
                          <td className="py-3 px-4 text-slate-600">{p.category}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                            {formatBDT(p.price)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                            {p.stock}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                            {p.soldCount}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => onDeleteProduct(p.id)}
                              aria-label={`Delete ${p.name}`}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Orders Management Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-display font-bold text-2xl text-slate-900">
                    Orders ({filteredOrders.length})
                  </h1>
                  <p className="text-sm text-slate-500">
                    Update fulfillment statuses in real time for customer order tracking.
                  </p>
                </div>

                <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-slate-200 rounded-lg">
                  {(['All', 'Pending', 'Processing', 'Shipped', 'Delivered'] as const).map(
                    (st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setOrderStatusFilter(st)}
                        className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                          orderStatusFilter === st
                            ? 'bg-violet-700 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4">Payment</th>
                        <th className="py-3 px-4 text-right">Total</th>
                        <th className="py-3 px-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredOrders.map((o) => (
                        <tr key={o.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-mono font-bold text-slate-900">
                            #{o.id}
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{o.customerName}</p>
                            <p className="text-xs text-slate-500">{o.city}</p>
                          </td>
                          <td className="py-3 px-4 text-slate-700">
                            {o.items.map((i) => `${i.name} (×${i.quantity})`).join(', ')}
                          </td>
                          <td className="py-3 px-4 uppercase text-xs font-mono text-slate-600">
                            {o.paymentMethod.replace('_', ' ')}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-slate-900">
                            {formatBDT(o.total)}
                          </td>
                          <td className="py-3 px-4">
                            <select
                              value={o.status}
                              onChange={(e) =>
                                onUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                              }
                              className={`h-8 px-2.5 rounded-lg border text-xs font-semibold focus:outline-none ${STATUS_BADGE_STYLES[o.status]}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Processing">Processing</option>
                              <option value="Shipped">Shipped</option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Customers Tab */}
          {activeTab === 'customers' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display font-bold text-2xl text-slate-900">
                  Customers ({customers.length})
                </h1>
                <p className="text-sm text-slate-500">
                  Verified shoppers across Dhaka, Chattogram, and Sylhet.
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">City</th>
                        <th className="py-3 px-4 text-right">Orders</th>
                        <th className="py-3 px-4 text-right">Total Spent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {customers.map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <p className="font-semibold text-slate-900">{c.name}</p>
                            <p className="text-xs text-slate-500">{c.email}</p>
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-600">
                            {c.phone}
                          </td>
                          <td className="py-3 px-4 text-slate-700">{c.city}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                            {c.ordersCount}
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-violet-700">
                            {formatBDT(c.totalSpent)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-5">
              <div>
                <h1 className="font-display font-bold text-2xl text-slate-900">
                  Storefront Analytics
                </h1>
                <p className="text-sm text-slate-500">
                  Payment method share and category performance across TechZone and FashionZone.
                </p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    Payment Channel Mix
                  </h2>
                  {[
                    { label: 'bKash Digital Wallet', pct: 42 },
                    { label: 'Credit / Debit Card', pct: 26 },
                    { label: 'Nagad Instant Pay', pct: 18 },
                    { label: 'Cash on Delivery (COD)', pct: 14 },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700">{item.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {item.pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-violet-700"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
                  <h2 className="font-display font-bold text-lg text-slate-900">
                    Storefront Revenue Split
                  </h2>
                  {[
                    { label: 'TechZone (Electronics & Gadgets)', pct: 68 },
                    { label: 'FashionZone (Apparel & Footwear)', pct: 32 },
                  ].map((item) => (
                    <div key={item.label} className="space-y-1.5">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-slate-700">{item.label}</span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {item.pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-indigo-600"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add Product Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleCreateProduct}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-slate-900">Add New Product</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Galaxy Watch Ultra"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Store</label>
                  <select
                    value={newBrand}
                    onChange={(e) => {
                      const b = e.target.value as StoreBrand;
                      setNewBrand(b);
                      setNewCategory(b === 'techzone' ? 'Smartphones' : "Men's Wear");
                    }}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white"
                  >
                    <option value="techzone">TechZone</option>
                    <option value="fashionzone">FashionZone</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (৳)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Original (৳)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={newOriginalPrice}
                    onChange={(e) => setNewOriginalPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Stock</label>
                  <input
                    type="number"
                    min={1}
                    value={newStock}
                    onChange={(e) => setNewStock(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Short product description..."
                  className="w-full p-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="h-10 px-4 rounded-lg border border-slate-200 text-sm font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold"
              >
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
