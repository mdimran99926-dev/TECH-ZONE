import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Headphones,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  Truck,
} from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { CartItem, Order, PaymentMethod, StoreBrand } from '../types';
import { ProductVisual } from './ProductVisual';

interface CheckoutViewProps {
  activeBrand: StoreBrand;
  items: CartItem[];
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onBackToStore: () => void;
  onPlaceOrder: (orderData: {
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
  }) => Order;
  onTrackOrder: (orderId: string) => void;
  onOpenAdmin: () => void;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  badgeText: string;
  badgeColor: string;
}> = [
  {
    id: 'card',
    title: 'Credit / Debit Card',
    subtitle: 'Pay with Visa, Mastercard, or AMEX',
    badgeText: 'VISA / MC',
    badgeColor: 'text-indigo-700 bg-indigo-50 border-indigo-200',
  },
  {
    id: 'bkash',
    title: 'bKash',
    subtitle: 'Pay securely with your bKash wallet',
    badgeText: 'bKash',
    badgeColor: 'text-pink-700 bg-pink-50 border-pink-200',
  },
  {
    id: 'nagad',
    title: 'Nagad',
    subtitle: 'Instant digital checkout with Nagad',
    badgeText: 'Nagad',
    badgeColor: 'text-orange-700 bg-orange-50 border-orange-200',
  },
  {
    id: 'mobile_banking',
    title: 'Mobile Banking',
    subtitle: 'Pay with Rocket, Upay, or SureCash',
    badgeText: 'Rocket',
    badgeColor: 'text-purple-700 bg-purple-50 border-purple-200',
  },
  {
    id: 'cod',
    title: 'Cash on Delivery',
    subtitle: 'Pay cash when you receive your parcel',
    badgeText: 'COD',
    badgeColor: 'text-emerald-700 bg-emerald-50 border-emerald-200',
  },
];

export function CheckoutView({
  activeBrand,
  items,
  onUpdateQty,
  onRemoveItem,
  onBackToStore,
  onPlaceOrder,
  onTrackOrder,
  onOpenAdmin,
}: CheckoutViewProps) {
  const [promoCode, setPromoCode] = useState('SAVE300');
  const [promoApplied, setPromoApplied] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');

  const [customerName, setCustomerName] = useState('Sadia Rahman');
  const [customerPhone, setCustomerPhone] = useState('01711-009988');
  const [city, setCity] = useState('Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('House 22, Road 4, Banani');
  const [paymentInput, setPaymentInput] = useState('01711-009988');
  const [formError, setFormError] = useState('');
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  const brandName = activeBrand === 'techzone' ? 'TechZone' : 'FashionZone';
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 60;
  const discount = promoApplied && subtotal >= 600 ? 300 : 0;
  const totalAmount = Math.max(0, subtotal + shippingFee - discount);

  const handleApplyPromo = () => {
    const clean = promoCode.trim().toUpperCase();
    if (clean === 'SAVE300' || clean === 'WELCOME300') {
      setPromoApplied(true);
      setFormError('');
    } else {
      setPromoApplied(false);
      setFormError('Invalid promo code. Try SAVE300 for ৳300 off.');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setFormError('Please enter your full name, phone number, and delivery address.');
      return;
    }

    const ref =
      paymentMethod === 'cod'
        ? 'COD-PARCEL'
        : paymentMethod === 'card'
          ? `CARD-${paymentInput.slice(-4) || '4242'}`
          : `${paymentMethod.toUpperCase()}-${paymentInput.slice(-4) || '8899'}`;

    const created = onPlaceOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      city: city.trim() || 'Dhaka',
      paymentMethod,
      paymentReference: ref,
      shippingFee,
      discount,
      subtotal,
      total: totalAmount,
    });
    setPlacedOrder(created);
  };

  if (placedOrder) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
              Order Confirmed
            </p>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-slate-900">
              Thank you, {placedOrder.customerName}
            </h1>
            <p className="text-sm text-slate-600">
              Order <span className="font-mono font-bold text-slate-900">#{placedOrder.id}</span> has been received and is now preparing for dispatch to {placedOrder.city}.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-left space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Order Reference</span>
              <span className="font-mono font-semibold text-slate-900">#{placedOrder.id}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Payment Method</span>
              <span className="font-semibold text-slate-900 uppercase">{placedOrder.paymentMethod.replace('_', ' ')}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500">Delivery Address</span>
              <span className="font-medium text-slate-800 text-right">{placedOrder.deliveryAddress}, {placedOrder.city}</span>
            </div>
            <div className="pt-3 border-t border-slate-200 flex items-center justify-between">
              <span className="font-semibold text-slate-900">Total Paid / Payable</span>
              <span className="font-mono tabular-nums font-bold text-xl text-violet-700">
                {formatBDT(placedOrder.total)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onTrackOrder(placedOrder.id)}
              className="h-11 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold transition-colors"
            >
              Track Order Status
            </button>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="h-11 px-5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors"
            >
              View in Admin Dashboard
            </button>
            <button
              type="button"
              onClick={onBackToStore}
              className="h-11 px-5 rounded-lg text-violet-700 hover:bg-violet-50 text-sm font-semibold transition-colors"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-white border border-slate-200 rounded-2xl p-10 space-y-4">
          <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto" />
          <h1 className="font-display font-bold text-2xl text-slate-900">
            Your checkout bag is empty
          </h1>
          <p className="text-sm text-slate-500">
            Browse TechZone gadgets or FashionZone collections and add items to proceed.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="h-11 px-6 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Storefront
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl text-slate-900">Secure Checkout</h1>
          <p className="text-sm text-slate-500">
            Complete your {brandName} order with local mobile wallets, cards, or Cash on Delivery.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToStore}
          className="text-sm font-semibold text-violet-700 hover:text-violet-800 inline-flex items-center gap-1.5 whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Store
        </button>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Column 1: Order Summary */}
        <section className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-violet-700 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                1
              </span>
              <h2 className="font-display font-bold text-lg text-slate-900">Order Summary</h2>
            </div>

            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.selectedColor ?? ''}-${item.selectedSize ?? ''}`}
                  className="flex gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/70"
                >
                  <div className="w-16 h-16 rounded-lg overflow-hidden bg-white border border-slate-200 shrink-0">
                    <ProductVisual
                      visualKind={item.visualKind}
                      imageUrl={item.imageUrl}
                      alt={item.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display font-semibold text-sm text-slate-900 line-clamp-1">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label="Remove item"
                        className="text-slate-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {(item.selectedSize || item.selectedColor) && (
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        {[item.selectedSize && `Size: ${item.selectedSize}`, item.selectedColor && `Color: ${item.selectedColor}`]
                          .filter(Boolean)
                          .join(' | ')}
                      </p>
                    )}

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-mono tabular-nums font-bold text-sm text-violet-700">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                        {item.originalPrice && (
                          <span className="font-mono tabular-nums text-xs text-slate-400 line-through">
                            {formatBDT(item.originalPrice * item.quantity)}
                          </span>
                        )}
                      </div>

                      <div className="inline-flex items-center border border-slate-200 rounded-md bg-white">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
                          aria-label="Decrease quantity"
                          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center font-mono tabular-nums text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, 1)}
                          aria-label="Increase quantity"
                          className="w-6 h-6 flex items-center justify-center text-slate-600 hover:text-slate-900"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Promo Code Input */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo code (SAVE300)"
                  className="w-full h-10 pl-9 pr-3 rounded-lg border border-slate-200 text-xs font-mono uppercase focus:outline-none focus:border-violet-600"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyPromo}
                className="h-10 px-4 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-800 text-xs font-semibold whitespace-nowrap"
              >
                Apply
              </button>
            </div>

            {/* Cost Breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-slate-200 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <Truck className="w-4 h-4 text-slate-400" />
                  Shipping Fee
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {shippingFee === 0 ? 'Free' : formatBDT(shippingFee)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span className="inline-flex items-center gap-2">
                  <Tag className="w-4 h-4 text-slate-400" />
                  Discount
                </span>
                <span className="font-mono tabular-nums font-semibold text-emerald-700">
                  -{formatBDT(discount)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-violet-50 border border-violet-100 flex items-center justify-between">
              <span className="font-display font-bold text-base text-slate-900">Total Amount</span>
              <span className="font-mono tabular-nums font-extrabold text-xl text-violet-700">
                {formatBDT(totalAmount)}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-violet-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-slate-900">Your order is safe and secure</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  We use industry-standard encryption to protect your transaction.
                </p>
              </div>
            </div>
          </div>

          {/* Mini Guarantee Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 grid grid-cols-3 gap-2 text-center">
            <div className="space-y-0.5">
              <Truck className="w-4 h-4 text-violet-700 mx-auto" />
              <p className="text-[11px] font-semibold text-slate-900">Free Shipping</p>
              <p className="text-[10px] text-slate-500">Over ৳999</p>
            </div>
            <div className="space-y-0.5 border-x border-slate-100">
              <RotateCcw className="w-4 h-4 text-violet-700 mx-auto" />
              <p className="text-[11px] font-semibold text-slate-900">7 Days Return</p>
              <p className="text-[10px] text-slate-500">Easy Policy</p>
            </div>
            <div className="space-y-0.5">
              <Headphones className="w-4 h-4 text-violet-700 mx-auto" />
              <p className="text-[11px] font-semibold text-slate-900">24/7 Support</p>
              <p className="text-[10px] text-slate-500">Always Here</p>
            </div>
          </div>
        </section>

        {/* Column 2: Delivery & Select Payment Method */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
          {/* Delivery Details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-violet-700 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                2
              </span>
              <h2 className="font-display font-bold text-lg text-slate-900">Delivery Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-violet-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City / District</label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:border-violet-600"
                >
                  <option value="Dhaka">Dhaka</option>
                  <option value="Chattogram">Chattogram</option>
                  <option value="Sylhet">Sylhet</option>
                  <option value="Rajshahi">Rajshahi</option>
                  <option value="Khulna">Khulna</option>
                  <option value="Cumilla">Cumilla</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                />
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-violet-700 text-white font-mono text-xs font-bold flex items-center justify-center shrink-0">
                3
              </span>
              <h2 className="font-display font-bold text-lg text-slate-900">Select Payment Method</h2>
            </div>

            <div className="space-y-2.5">
              {PAYMENT_OPTIONS.map((option) => {
                const selected = paymentMethod === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                      selected
                        ? 'border-violet-600 bg-violet-50/70 ring-1 ring-violet-600'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={selected}
                        onChange={() => setPaymentMethod(option.id)}
                        className="w-4 h-4 accent-violet-700"
                      />
                      <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center text-violet-700 shrink-0">
                        {option.id === 'card' ? (
                          <CreditCard className="w-4 h-4" />
                        ) : option.id === 'cod' ? (
                          <Banknote className="w-4 h-4" />
                        ) : (
                          <Smartphone className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">{option.title}</p>
                        <p className="text-xs text-slate-500 truncate">{option.subtitle}</p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold whitespace-nowrap shrink-0 ${option.badgeColor}`}
                    >
                      {option.badgeText}
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Payment Context Input */}
            {paymentMethod !== 'cod' && (
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  {paymentMethod === 'card'
                    ? 'Card Number (Demo Verification)'
                    : `${paymentMethod.toUpperCase()} Wallet Number`}
                </label>
                <input
                  type="text"
                  value={paymentInput}
                  onChange={(e) => setPaymentInput(e.target.value)}
                  placeholder={paymentMethod === 'card' ? '4532 •••• •••• 4242' : '017XX-XXXXXX'}
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-sm font-mono focus:outline-none focus:border-violet-600"
                />
              </div>
            )}
          </div>

          {formError && (
            <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
              {formError}
            </p>
          )}

          <div className="space-y-3 pt-1">
            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Lock className="w-4 h-4" />
              Place Order &amp; Pay <span className="font-mono tabular-nums">{formatBDT(totalAmount)}</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onBackToStore}
              className="w-full h-9 text-xs font-semibold text-violet-700 hover:text-violet-800 flex items-center justify-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Shopping
            </button>
          </div>
        </section>

        {/* Column 3: Why Shop With Us Sidebar */}
        <aside className="lg:col-span-3 space-y-4">
          <div className="rounded-2xl overflow-hidden border border-violet-200 bg-white">
            <div className="bg-gradient-to-r from-violet-700 to-indigo-700 px-5 py-4 text-white">
              <h3 className="font-display font-bold text-base leading-snug">
                Why Shop with {brandName}?
              </h3>
            </div>
            <ul className="p-5 space-y-3.5 text-sm text-slate-700">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-700 shrink-0" />
                <span>100% Authentic Products</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-700 shrink-0" />
                <span>Encrypted Payment Gateway</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-700 shrink-0" />
                <span>Fast Nationwide Courier</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-violet-700 shrink-0" />
                <span>Hassle-Free 7-Day Returns</span>
              </li>
            </ul>
          </div>

          <div className="rounded-2xl p-6 bg-gradient-to-br from-violet-700 via-purple-700 to-indigo-800 text-white space-y-3 shadow-sm">
            <ShoppingBag className="w-8 h-8 text-violet-200" />
            <h3 className="font-display font-bold text-xl leading-tight">
              Shop Smart, Look Amazing
            </h3>
            <p className="text-xs text-violet-100 leading-relaxed">
              Earn reward points on every purchase and unlock priority support across Dhaka and nationwide.
            </p>
          </div>
        </aside>
      </form>
    </main>
  );
}
