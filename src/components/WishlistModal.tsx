import { Heart, ShoppingCart, Trash2, X } from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface WishlistModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product) => void;
}

export function WishlistModal({
  isOpen,
  onClose,
  products,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
}: WishlistModalProps) {
  if (!isOpen) return null;

  const items = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-violet-700" />
            <h2 className="font-display font-bold text-lg text-slate-900">
              Saved Wishlist ({items.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <Heart className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="font-display font-semibold text-slate-900">Your wishlist is empty</p>
              <p className="text-sm text-slate-500">
                Save your favorite gadgets or outfits to revisit them anytime.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-4 p-3 rounded-xl border border-slate-200 bg-white"
              >
                <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-100 shrink-0">
                  <ProductVisual
                    visualKind={item.visualKind}
                    imageUrl={item.imageUrl}
                    alt={item.name}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-slate-500">{item.category}</p>
                  <p className="font-display font-semibold text-sm text-slate-900 truncate">
                    {item.name}
                  </p>
                  <p className="font-mono tabular-nums font-bold text-sm text-violet-700 mt-0.5">
                    {formatBDT(item.price)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(item);
                      onClose();
                    }}
                    title="Move to Cart"
                    className="h-9 px-3 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5" />
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(item.id)}
                    aria-label="Remove from wishlist"
                    className="w-9 h-9 rounded-lg border border-slate-200 hover:bg-rose-50 hover:text-rose-600 text-slate-500 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
