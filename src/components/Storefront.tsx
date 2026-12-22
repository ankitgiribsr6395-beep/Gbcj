import React, { useMemo, useState } from 'react';
import {
  Globe,
  Search,
  ShoppingBag,
  ShieldCheck,
  Sprout,
  Truck,
  User,
  Wallet,
  Award,
} from 'lucide-react';
import type { CategoryId, CartItem, Language, LoginIntent, Product } from '../types/store';
import { CATEGORY_LIST, getCategoryLabel, t } from '../lib/i18n';
import { HERO_BANNER_IMAGE } from '../data/starterCatalog';
import { BrandLogo } from './BrandLogo';
import { PWAInstallButton } from './PWAControls';

interface StorefrontProps {
  products: Product[];
  cartItems: CartItem[];
  lang: Language;
  isSignedIn: boolean;
  isAdmin: boolean;
  userName?: string | null;
  onToggleLang: (lang: Language) => void;
  onOpenLogin: (intent: LoginIntent) => void;
  onSignOut: () => void;
  onAddToCart: (product: Product, qty: number) => void;
  onSelectProduct: (product: Product) => void;
  onGoToTrack: () => void;
  onGoToAdmin: () => void;
}

const ProductCard: React.FC<{
  product: Product;
  lang: Language;
  qtyInCart: number;
  onAdd: () => void;
  onSelect: () => void;
}> = ({ product, lang, qtyInCart, onAdd, onSelect }) => {
  const [imgError, setImgError] = useState(false);
  const copy = t(lang);
  const title = lang === 'hi' ? product.nameHi : product.nameEn;
  const savings = product.mrp > product.price ? product.mrp - product.price : 0;

  return (
    <article className="group flex flex-col rounded-2xl bg-white border border-[#E0E8E2] overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={onSelect}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFF4F0] text-left focus-visible:outline-2 focus-visible:outline-[#1B6B3A]"
      >
        {!imgError ? (
          <img
            src={product.imageUrl}
            alt={title}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-4 text-[#1B6B3A]">
            <Sprout className="h-10 w-10" />
            <span className="mt-2 text-xs font-medium text-center">{title}</span>
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <div className="text-[11px] font-medium text-[#546A5E] truncate">
          {getCategoryLabel(product.category, lang)} · {product.brand}
        </div>

        <button
          type="button"
          onClick={onSelect}
          className="mt-1 text-left text-sm sm:text-base font-semibold text-[#12261C] leading-snug line-clamp-2 hover:text-[#1B6B3A] transition-colors"
        >
          {title}
        </button>

        <div className="mt-1 text-xs text-[#546A5E]">{product.unit}</div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-2">
          <div>
            <div className="text-base sm:text-lg font-bold font-mono tabular-nums text-[#12261C] leading-none">
              ₹{product.price.toLocaleString('en-IN')}
            </div>
            {savings > 0 && (
              <div className="mt-1 flex items-center gap-1.5 text-[11px] font-mono tabular-nums">
                <span className="text-[#546A5E] line-through">
                  ₹{product.mrp.toLocaleString('en-IN')}
                </span>
                <span className="text-[#1B6B3A] font-semibold">
                  -{Math.round((savings / product.mrp) * 100)}%
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!product.inStock || product.stock <= 0}
            onClick={onAdd}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B6B3A] px-3 sm:px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#14532D] active:scale-[0.97] disabled:opacity-45 transition-all min-h-[40px] whitespace-nowrap shrink-0"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span>
              {qtyInCart > 0
                ? `${copy.inCart} (${qtyInCart})`
                : !product.inStock || product.stock <= 0
                ? copy.outOfStock
                : lang === 'hi'
                ? 'जोड़ें'
                : 'Add'}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const Storefront: React.FC<StorefrontProps> = ({
  products,
  cartItems,
  lang,
  isSignedIn,
  isAdmin,
  userName,
  onToggleLang,
  onOpenLogin,
  onSignOut,
  onAddToCart,
  onSelectProduct,
  onGoToTrack,
  onGoToAdmin,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryId>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const copy = t(lang);

  const filteredProducts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.nameHi.toLowerCase().includes(q) ||
        p.nameEn.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, selectedCategory, searchTerm]);

  const scrollToCatalog = () => {
    const el = document.getElementById('catalog');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="pb-24 md:pb-10">
      {/* Compact Non-Sticky Utility Toolbar (Language, Install App, Dual Login) */}
      <div className="border-b border-[#E0E8E2] bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div
              role="group"
              aria-label="Language"
              className="inline-flex items-center rounded-lg bg-[#EFF4F0] p-0.5"
            >
              <button
                type="button"
                onClick={() => onToggleLang('hi')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors min-h-[34px] whitespace-nowrap ${
                  lang === 'hi'
                    ? 'bg-white text-[#1B6B3A] shadow-sm'
                    : 'text-[#546A5E] hover:text-[#12261C]'
                }`}
              >
                <Globe className="h-3.5 w-3.5" />
                हिंदी
              </button>
              <button
                type="button"
                onClick={() => onToggleLang('en')}
                className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors min-h-[34px] whitespace-nowrap ${
                  lang === 'en'
                    ? 'bg-white text-[#1B6B3A] shadow-sm'
                    : 'text-[#546A5E] hover:text-[#12261C]'
                }`}
              >
                English
              </button>
            </div>
            <PWAInstallButton lang={lang} />
          </div>

          <div className="flex items-center gap-2">
            {isSignedIn ? (
              <>
                <span className="hidden sm:inline text-xs text-[#546A5E] truncate max-w-[160px]">
                  {userName}
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={onGoToAdmin}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F5EC] px-3 py-1.5 text-xs font-semibold text-[#1B6B3A] hover:bg-[#d8eedf] min-h-[36px] whitespace-nowrap"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {copy.navAdmin}
                  </button>
                )}
                <button
                  type="button"
                  onClick={onSignOut}
                  className="rounded-lg border border-[#E0E8E2] bg-white px-3 py-1.5 text-xs font-medium text-[#546A5E] hover:text-[#12261C] min-h-[36px] whitespace-nowrap"
                >
                  {copy.logout}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenLogin('customer')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E0E8E2] bg-white px-3 py-1.5 text-xs font-semibold text-[#12261C] hover:bg-[#F8FAF8] min-h-[36px] whitespace-nowrap"
                >
                  <User className="h-3.5 w-3.5 text-[#1B6B3A]" />
                  {copy.customerLogin}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLogin('admin')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#1B6B3A]/25 bg-[#E8F5EC] px-3 py-1.5 text-xs font-semibold text-[#1B6B3A] hover:bg-[#d8eedf] min-h-[36px] whitespace-nowrap"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {copy.shopkeeperLogin}
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Hero Section with Apna Kisan Store Logo & Lush Farming Photograph */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="overflow-hidden rounded-3xl bg-[#12261C] grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between bg-[#143D24] text-white">
            <div>
              <BrandLogo size="md" inverted />
              <p className="mt-5 text-xs font-medium text-[#CBEAD6] tracking-wide">
                {copy.heroTag}
              </p>
              <h1
                className="mt-3 text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.15] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {copy.heroTitle}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-[#E2F2E8] leading-relaxed max-w-xl">
                {copy.heroSubtitle}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#14532D] hover:bg-[#EFF4F0] active:scale-[0.98] transition-all min-h-[48px] whitespace-nowrap"
              >
                {copy.shopNow}
              </button>
              <button
                type="button"
                onClick={onGoToTrack}
                className="rounded-xl border border-white/35 bg-transparent px-5 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors min-h-[48px] whitespace-nowrap"
              >
                {copy.trackOrderBtn}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto min-h-[260px] lg:min-h-full">
            <img
              src={HERO_BANNER_IMAGE}
              alt="Lush green Indian farmland at golden hour"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#143D24]/35 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#143D24]/30 lg:via-transparent lg:to-transparent"
            />
          </div>
        </div>

        {/* 4-Column Service Promise Strip */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { icon: <Truck className="h-5 w-5 text-[#1B6B3A]" />, title: copy.panIndiaNote },
            { icon: <Wallet className="h-5 w-5 text-[#1B6B3A]" />, title: copy.codNote },
            { icon: <ShoppingBag className="h-5 w-5 text-[#1B6B3A]" />, title: copy.freeDeliveryNote },
            { icon: <Award className="h-5 w-5 text-[#1B6B3A]" />, title: copy.authenticNote },
          ].map((item) => (
            <div
              key={item.title}
              className="flex items-center gap-3 rounded-2xl bg-white border border-[#E0E8E2] px-4 py-3.5"
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="text-xs sm:text-sm font-medium text-[#12261C] leading-snug">
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Catalog Section: Search + 6 Categories + Product Grid */}
      <section id="catalog" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-10 sm:pt-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#12261C]">
              {selectedCategory === 'all'
                ? lang === 'hi'
                  ? 'सभी कृषि उत्पाद'
                  : 'All Farming Supplies'
                : getCategoryLabel(selectedCategory, lang)}
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#546A5E]">
              {copy.productsCount(filteredProducts.length)}
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#546A5E]" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full rounded-xl border border-[#E0E8E2] bg-white pl-10 pr-4 py-2.5 text-sm text-[#12261C] focus:border-[#1B6B3A] focus:outline-none min-h-[44px]"
            />
          </div>
        </div>

        {/* Interactive Category Filter Buttons */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
              selectedCategory === 'all'
                ? 'bg-[#1B6B3A] border-[#1B6B3A] text-white'
                : 'bg-white border-[#E0E8E2] text-[#314A3D] hover:bg-[#EFF4F0]'
            }`}
          >
            {copy.allCategories}
          </button>
          {CATEGORY_LIST.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap shrink-0 min-h-[42px] ${
                selectedCategory === cat.id
                  ? 'bg-[#1B6B3A] border-[#1B6B3A] text-white'
                  : 'bg-white border-[#E0E8E2] text-[#314A3D] hover:bg-[#EFF4F0]'
              }`}
            >
              {lang === 'hi' ? cat.shortHi : cat.shortEn}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white border border-[#E0E8E2] py-16 text-center">
            <Sprout className="mx-auto h-10 w-10 text-[#8CA394]" />
            <p className="mt-3 text-sm text-[#546A5E]">{copy.emptySearch}</p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('all');
                setSearchTerm('');
              }}
              className="mt-4 rounded-xl border border-[#1B6B3A]/30 px-4 py-2 text-xs font-semibold text-[#1B6B3A] hover:bg-[#E8F5EC] min-h-[40px]"
            >
              {copy.resetFilters}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {filteredProducts.map((product) => {
              const qtyInCart =
                cartItems.find((i) => i.productId === product.id)?.quantity || 0;
              return (
                <ProductCard
                  key={product.id}
                  product={product}
                  lang={lang}
                  qtyInCart={qtyInCart}
                  onAdd={() => onAddToCart(product, 1)}
                  onSelect={() => onSelectProduct(product)}
                />
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
