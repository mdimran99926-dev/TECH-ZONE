import { useState } from 'react';
import { Check, Heart, ShoppingCart, Star, X } from 'lucide-react';
import { formatBDT } from '../data/initialData';
import { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  isWishlisted: boolean;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (product: Product, color?: string, size?: string) => void;
  onOrderNow: (product: Product, color?: string, size?: string) => void;
}

export function ProductModal({
  product,
  onClose,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onOrderNow,
}: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<string | undefined>(
    product?.variants.colors?.[0]
  );
  const [selectedSize, setSelectedSize] = useState<string | undefined>(
    product?.variants.sizes?.[0]
  );

  if (!product) return null;

  const activeColor = selectedColor ?? product.variants.colors?.[0];
  const activeSize = selectedSize ?? product.variants.sizes?.[0];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="md:col-span-6 aspect-[4/3] md:aspect-auto bg-slate-100 relative">
          <ProductVisual
            visualKind={product.visualKind}
            imageUrl={product.imageUrl}
            alt={product.name}
          />
          {product.discountPercent ? (
            <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-rose-600 text-white font-mono tabular-nums text-xs font-semibold">
              -{product.discountPercent}% OFF
            </span>
          ) : null}
        </div>

        <div className="md:col-span-6 p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">
                  {product.brand === 'techzone' ? 'TechZone' : 'FashionZone'} · {product.category}
                </p>
                <h3 className="font-display font-bold text-xl text-slate-900 mt-1">
                  {product.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700 font-medium">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                {product.rating.toFixed(1)}
              </span>
              <span className="text-slate-300">·</span>
              <span className="text-emerald-700 font-medium inline-flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                In Stock ({product.stock} available)
              </span>
            </div>

            <div className="flex items-baseline gap-2.5">
              <span className="font-mono tabular-nums font-bold text-2xl text-violet-700">
                {formatBDT(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="font-mono tabular-nums text-sm text-slate-400 line-through">
                  {formatBDT(product.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>

            {product.variants.colors && product.variants.colors.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Color</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        activeColor === color
                          ? 'border-violet-700 bg-violet-50 text-violet-800 font-semibold'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variants.sizes && product.variants.sizes.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">
                  {product.brand === 'techzone' ? 'Option / Capacity' : 'Size'}
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                        activeSize === size
                          ? 'border-violet-700 bg-violet-50 text-violet-800 font-semibold'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onOrderNow(product, activeColor, activeSize);
                onClose();
              }}
              className="flex-1 h-11 rounded-lg bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              Order Now
            </button>
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, activeColor, activeSize);
                onClose();
              }}
              className="flex-1 h-11 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label="Toggle wishlist"
              className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                isWishlisted
                  ? 'border-rose-200 bg-rose-50 text-rose-600'
                  : 'border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-600' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
