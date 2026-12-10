import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { CartItem, Order, PaymentMethod } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onProceedToCheckout: () => void;
  onOrderAllFromCart: (orderData: {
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
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onProceedToCheckout,
  onOrderAllFromCart,
  onTrackOrder,
}: CartDrawerProps) {
  const [step, setStep] = useState<'items' | 'order_form' | 'confirmed'>('items');
  const [customerName, setCustomerName] = useState('Sadia Rahman');
  const [customerPhone, setCustomerPhone] = useState('01711-009988');
  const [city, setCity] = useState('Dhaka');
  const [deliveryAddress, setDeliveryAddress] = useState('House 22, Road 4, Banani');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bkash');
  const [paymentNumber, setPaymentNumber] = useState('01711-009988');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const totalUnits = items.reduce((s, i) => s + i.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);
  const shippingFee = subtotal >= freeShippingThreshold || subtotal === 0 ? 0 : 60;
  const grandTotal = subtotal + shippingFee;

  const handleClose = () => {
    setStep('items');
    setConfirmedOrder(null);
    setErrorMsg('');
    onClose();
  };

  const handleSubmitCartOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setErrorMsg('Please enter your name, phone number, and delivery address.');
      return;
    }

    const ref =
      paymentMethod === 'cod'
        ? 'COD-PARCEL'
        : `${paymentMethod.toUpperCase()}-${paymentNumber.slice(-4) || '8899'}`;

    const order = onOrderAllFromCart({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      deliveryAddress: deliveryAddress.trim(),
      city,
      paymentMethod,
      paymentReference: ref,
      shippingFee,
      discount: 0,
      subtotal,
      total: grandTotal,
    });

    setConfirmedOrder(order);
    setStep('confirmed');
    setErrorMsg('');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-violet-700" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              {step === 'order_form'
                ? `Order All (${totalUnits} items)`
                : step === 'confirmed'
                  ? 'Order Confirmed'
                  : `Shopping Cart (${totalUnits})`}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close cart"
            className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Confirmed Receipt Inside Cart */}
        {step === 'confirmed' && confirmedOrder ? (
          <div className="flex-1 overflow-y-auto p-6 flex flex-col justify-center items-center text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                All Cart Products Ordered
              </p>
              <h3 className="font-display font-bold text-xl text-slate-900">
                Order #{confirmedOrder.id} Placed!
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {confirmedOrder.items.length} product(s) confirmed for {confirmedOrder.customerName} ({confirmedOrder.city}).
              </p>
            </div>

            <div className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2 text-xs">
              {confirmedOrder.items.map((item, i) => (
                <div key={i} className="flex items-center justify-between gap-2 text-slate-700">
                  <span className="truncate">
                    {item.name} × <span className="font-mono">{item.quantity}</span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold shrink-0">
                    {formatBDT(item.price * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm">
                <span className="font-semibold text-slate-900">Total</span>
                <span className="font-mono tabular-nums font-bold text-violet-700">
                  {formatBDT(confirmedOrder.total)}
                </span>
              </div>
            </div>

            <div className="w-full space-y-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  const id = confirmedOrder.id;
                  handleClose();
                  onTrackOrder(id);
                }}
                className="w-full h-11 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold"
              >
                Track Order #{confirmedOrder.id}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="w-full h-10 rounded-lg border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : step === 'order_form' && items.length > 0 ? (
          /* Quick Order Form Inside Cart Drawer */
          <form onSubmit={handleSubmitCartOrder} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <button
                type="button"
                onClick={() => setStep('items')}
                className="text-xs font-semibold text-violet-700 hover:text-violet-800 inline-flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back to Cart Items ({totalUnits})
              </button>

              {/* Compact List of All Items Being Ordered */}
              <div className="p-3.5 rounded-xl bg-violet-50/70 border border-violet-100 space-y-2">
                <p className="text-xs font-semibold text-violet-900">
                  Ordering All Cart Products Together:
                </p>
                <div className="space-y-1 max-h-28 overflow-y-auto">
                  {items.map((it, i) => (
                    <div key={i} className="flex justify-between text-xs text-slate-700">
                      <span className="truncate pr-2">
                        {it.name} × <span className="font-mono">{it.quantity}</span>
                      </span>
                      <span className="font-mono tabular-nums font-semibold shrink-0">
                        {formatBDT(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-violet-200/70 flex justify-between text-xs font-bold text-slate-900">
                  <span>Total (incl. {shippingFee === 0 ? 'Free' : formatBDT(shippingFee)} shipping)</span>
                  <span className="font-mono tabular-nums text-violet-700">{formatBDT(grandTotal)}</span>
                </div>
              </div>

              {/* Delivery Form */}
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-violet-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      City
                    </label>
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
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Delivery Address
                  </label>
                  <input
                    type="text"
                    required
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm focus:outline-none focus:border-violet-600"
                  />
                </div>

                {/* Payment Method */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    Payment Method
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'bkash' as PaymentMethod, label: 'bKash', icon: Smartphone },
                      { id: 'nagad' as PaymentMethod, label: 'Nagad', icon: Smartphone },
                      { id: 'cod' as PaymentMethod, label: 'Cash on Delivery', icon: Banknote },
                      { id: 'card' as PaymentMethod, label: 'Card', icon: CreditCard },
                    ].map((pm) => {
                      const Icon = pm.icon;
                      const active = paymentMethod === pm.id;
                      return (
                        <button
                          key={pm.id}
                          type="button"
                          onClick={() => setPaymentMethod(pm.id)}
                          className={`h-10 px-3 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-colors ${
                            active
                              ? 'border-violet-600 bg-violet-50 text-violet-800'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{pm.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {paymentMethod !== 'cod' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {paymentMethod === 'card'
                        ? 'Card Last 4 / Number'
                        : `${paymentMethod.toUpperCase()} Number`}
                    </label>
                    <input
                      type="text"
                      value={paymentNumber}
                      onChange={(e) => setPaymentNumber(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 text-sm font-mono focus:outline-none focus:border-violet-600"
                    />
                  </div>
                )}
              </div>

              {errorMsg && (
                <p className="text-xs font-semibold text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {errorMsg}
                </p>
              )}
            </div>

            <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-2">
              <button
                type="submit"
                className="w-full h-11 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                Confirm &amp; Order All · <span className="font-mono tabular-nums">{formatBDT(grandTotal)}</span>
              </button>
            </div>
          </form>
        ) : (
          /* Default Cart Items List */
          <>
            {items.length > 0 && (
              <div className="px-6 py-3 bg-violet-50/70 border-b border-violet-100">
                <p className="text-xs font-medium text-violet-900">
                  {remainingForFreeShipping === 0 ? (
                    'Unlocked: Free delivery across Bangladesh on this order.'
                  ) : (
                    <>
                      Add <span className="font-mono font-bold">{formatBDT(remainingForFreeShipping)}</span> more for Free Shipping
                    </>
                  )}
                </p>
                <div className="w-full h-1.5 rounded-full bg-violet-200/70 mt-2 overflow-hidden">
                  <div
                    className="h-full bg-violet-700 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, Math.round((subtotal / freeShippingThreshold) * 100))}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {items.length === 0 ? (
                <div className="text-center py-16 space-y-3">
                  <ShoppingBag className="w-11 h-11 text-slate-300 mx-auto" />
                  <p className="font-display font-semibold text-slate-900">Your cart is empty</p>
                  <p className="text-sm text-slate-500">
                    Add gadgets or fashion essentials to order them together.
                  </p>
                </div>
              ) : (
                items.map((item, idx) => (
                  <div
                    key={`${item.productId}-${item.selectedColor ?? ''}-${item.selectedSize ?? ''}`}
                    className="flex gap-4 p-3 rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                      <ProductVisual
                        visualKind={item.visualKind}
                        imageUrl={item.imageUrl}
                        alt={item.name}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-sm text-slate-900 truncate">
                            {item.name}
                          </p>
                          {(item.selectedSize || item.selectedColor) && (
                            <p className="text-xs text-slate-500 mt-0.5 truncate">
                              {[
                                item.selectedSize && `Size: ${item.selectedSize}`,
                                item.selectedColor && `Color: ${item.selectedColor}`,
                              ]
                                .filter(Boolean)
                                .join(' · ')}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label="Remove item"
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-7 text-center font-mono tabular-nums text-xs font-semibold text-slate-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(idx, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 flex items-center justify-center text-slate-600 hover:text-slate-900"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="font-mono tabular-nums font-bold text-sm text-violet-700">
                          {formatBDT(item.price * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="space-y-1 text-sm">
                  <div className="flex items-center justify-between text-slate-600 text-xs">
                    <span>Shipping</span>
                    <span className="font-mono tabular-nums font-semibold">
                      {shippingFee === 0 ? 'Free' : formatBDT(shippingFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800">Total ({totalUnits} items)</span>
                    <span className="font-mono tabular-nums font-bold text-lg text-violet-700">
                      {formatBDT(grandTotal)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setStep('order_form')}
                  className="w-full h-11 rounded-lg bg-violet-700 hover:bg-violet-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  Order All Cart Items Now
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={onProceedToCheckout}
                  className="w-full h-9 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  Open Full Checkout Page (With Promo Code)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
