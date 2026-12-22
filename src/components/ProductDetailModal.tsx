import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Sprout, X } from 'lucide-react';
import type { Language, Product } from '../types/store';
import { getCategoryLabel, t } from '../lib/i18n';

interface ProductDetailModalProps {
  product: Product | null;
  lang: Language;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  lang,
  onClose,
  onAddToCart,
}) => {
  const [qty, setQty] = useState(1);
  const [imgError, setImgError] = useState(false);

  React.useEffect(() => {
    setQty(1);
    setImgError(false);
  }, [product?.id]);

  if (!product) return null;

  const copy = t(lang);
  const title = lang === 'hi' ? product.nameHi : product.nameEn;
  const desc = lang === 'hi' ? product.descriptionHi : product.descriptionEn;
  const usage = lang === 'hi' ? product.usageHi : product.usageEn;
  const discount = product.mrp > product.price ? product.mrp - product.price : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/50 p-0 md:p-6 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-t-3xl md:rounded-2xl bg-white border border-[#E0E8E2] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/90 text-[#12261C] border border-[#E0E8E2] hover:bg-[#F8FAF8]"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          <div className="bg-[#EFF4F0] aspect-[4/3] md:aspect-auto md:min-h-[380px] flex items-center justify-center overflow-hidden">
            {!imgError ? (
              <img
                src={product.imageUrl}
                alt={title}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-[#1B6B3A]">
                <Sprout className="h-12 w-12" />
                <span className="mt-3 text-sm font-medium text-center">{title}</span>
              </div>
            )}
          </div>

          <div className="p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#546A5E]">
                <span>{getCategoryLabel(product.category, lang)}</span>
                <span aria-hidden="true">·</span>
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span className={product.inStock && product.stock > 0 ? 'text-[#1B6B3A] font-medium' : 'text-red-700 font-medium'}>
                  {product.inStock && product.stock > 0 ? copy.inStock : copy.outOfStock}
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-bold text-[#12261C] leading-snug">
                {title}
              </h2>
              <p className="mt-1 text-sm text-[#546A5E]">{product.unit}</p>

              <div className="mt-5 flex items-baseline gap-3">
                <span className="text-3xl font-bold font-mono tabular-nums text-[#12261C]">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-sm font-mono tabular-nums text-[#546A5E] line-through">
                      {copy.mrp} ₹{product.mrp.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs font-semibold text-[#1B6B3A]">
                      {copy.save} ₹{discount.toLocaleString('en-IN')}
                    </span>
                  </>
                )}
              </div>

              <p className="mt-5 text-sm text-[#314A3D] leading-relaxed">
                {desc}
              </p>

              {usage && (
                <div className="mt-5 pt-4 border-t border-[#E0E8E2]">
                  <h3 className="text-xs font-semibold text-[#12261C]">
                    {copy.usageGuide}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#546A5E] leading-relaxed">
                    {usage}
                  </p>
                </div>
              )}

              <div className="mt-5 text-xs text-[#546A5E]">
                {copy.panIndiaNote} · {copy.codNote} · {copy.freeDeliveryNote}
              </div>
            </div>

            <div className="mt-8 flex items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-[#E0E8E2] bg-[#F8FAF8]">
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                  aria-label="Decrease quantity"
                  className="h-12 w-11 flex items-center justify-center text-[#12261C] hover:bg-[#EFF4F0] rounded-l-xl"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-mono font-semibold tabular-nums">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => setQty((prev) => Math.min(99, prev + 1))}
                  aria-label="Increase quantity"
                  className="h-12 w-11 flex items-center justify-center text-[#12261C] hover:bg-[#EFF4F0] rounded-r-xl"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={!product.inStock || product.stock <= 0}
                onClick={() => {
                  onAddToCart(product, qty);
                  onClose();
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-50 min-h-[48px] transition-colors"
              >
                <ShoppingBag className="h-4 w-4" />
                {copy.addToCart}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
