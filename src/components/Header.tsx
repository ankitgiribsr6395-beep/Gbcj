import React from 'react';
import {
  ShoppingBag,
  Store,
  Package,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import type { ActiveTab, Language } from '../types/store';
import { t } from '../lib/i18n';

interface HeaderProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  cartCount: number;
  onOpenCart: () => void;
  lang: Language;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  onSelectTab,
  cartCount,
  onOpenCart,
  lang,
}) => {
  const copy = t(lang);
  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'home', label: copy.navShop },
    { id: 'orders', label: copy.navOrders },
    { id: 'track', label: copy.navTrack },
    { id: 'admin', label: copy.navAdmin },
  ];

  return (
    <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-md border-b border-[#E0E8E2]">
      <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B6B3A] rounded-md whitespace-nowrap shrink-0"
        >
          <BrandLogo size="sm" />
        </button>

        {/* Zone 2: 4 Clean Single-Line Nav Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1B6B3A] ${
                  isActive
                    ? 'text-[#1B6B3A]'
                    : 'text-[#546A5E] hover:text-[#12261C]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1B6B3A] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 Primary Action (Cart) */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1B6B3A] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-[#14532D] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1B6B3A]"
          >
            <ShoppingBag className="h-4 w-4 shrink-0" />
            <span>{copy.cart}</span>
            <span className="font-mono tabular-nums">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
};

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  lang: Language;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  activeTab,
  onSelectTab,
  lang,
}) => {
  const copy = t(lang);
  const items: Array<{ id: ActiveTab; label: string; icon: React.ReactNode }> = [
    { id: 'home', label: copy.navShop, icon: <Store className="h-5 w-5" /> },
    { id: 'orders', label: copy.navOrders, icon: <Package className="h-5 w-5" /> },
    { id: 'track', label: copy.navTrack, icon: <MapPin className="h-5 w-5" /> },
    { id: 'admin', label: copy.navAdmin, icon: <ShieldCheck className="h-5 w-5" /> },
    { id: 'account', label: copy.navAccount, icon: <User className="h-5 w-5" /> },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-30 md:hidden bg-white/95 backdrop-blur-md border-t border-[#E0E8E2] pb-safe"
    >
      <div className="grid grid-cols-5 h-14 items-center">
        {items.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex flex-col items-center justify-center h-full min-h-[44px] transition-colors ${
                isActive ? 'text-[#1B6B3A]' : 'text-[#546A5E]'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 text-[10px] font-semibold leading-none whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
