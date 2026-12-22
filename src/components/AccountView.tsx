import React from 'react';
import { Globe, LogOut, ShieldCheck, User } from 'lucide-react';
import type { Language, LoginIntent, UserProfile } from '../types/store';
import { t } from '../lib/i18n';
import { PWAInstallButton } from './PWAControls';

interface AccountViewProps {
  lang: Language;
  isSignedIn: boolean;
  isAdmin: boolean;
  userEmail?: string | null;
  profile: UserProfile | null;
  onToggleLang: (lang: Language) => void;
  onOpenLogin: (intent: LoginIntent) => void;
  onGoToAdmin: () => void;
  onGoToOrders: () => void;
  onSignOut: () => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  lang,
  isSignedIn,
  isAdmin,
  userEmail,
  profile,
  onToggleLang,
  onOpenLogin,
  onGoToAdmin,
  onGoToOrders,
  onSignOut,
}) => {
  const copy = t(lang);

  return (
    <section className="mx-auto max-w-xl px-4 py-8 pb-24 space-y-5">
      <h1 className="text-2xl font-bold text-[#12261C]">{copy.navAccount}</h1>

      <div className="rounded-2xl bg-white border border-[#E0E8E2] p-5 space-y-4">
        {isSignedIn ? (
          <>
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8F5EC] text-[#1B6B3A]">
                {isAdmin ? <ShieldCheck className="h-6 w-6" /> : <User className="h-6 w-6" />}
              </div>
              <div className="min-w-0">
                <div className="text-base font-semibold text-[#12261C] truncate">
                  {profile?.displayName || userEmail}
                </div>
                <div className="text-xs text-[#546A5E] truncate">{userEmail}</div>
                <div className="text-xs font-medium text-[#1B6B3A] mt-0.5">
                  {isAdmin
                    ? lang === 'hi'
                      ? 'दुकानदार / एडमिन खाता'
                      : 'Shopkeeper / Admin Account'
                    : lang === 'hi'
                    ? 'ग्राहक खाता'
                    : 'Customer Account'}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 pt-2">
              <button
                type="button"
                onClick={onGoToOrders}
                className="w-full rounded-xl border border-[#E0E8E2] bg-[#F8FAF8] px-4 py-3 text-sm font-semibold text-[#12261C] text-left min-h-[46px]"
              >
                {copy.myOrders}
              </button>
              {isAdmin && (
                <button
                  type="button"
                  onClick={onGoToAdmin}
                  className="w-full rounded-xl bg-[#E8F5EC] px-4 py-3 text-sm font-semibold text-[#1B6B3A] text-left min-h-[46px]"
                >
                  {copy.adminTitle}
                </button>
              )}
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-2 w-full rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 min-h-[46px]"
              >
                <LogOut className="h-4 w-4" />
                {copy.logout}
              </button>
            </div>
          </>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => onOpenLogin('customer')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#1B6B3A] px-4 py-3 text-sm font-semibold text-white min-h-[48px]"
            >
              <User className="h-4 w-4" />
              {copy.customerLogin}
            </button>
            <button
              type="button"
              onClick={() => onOpenLogin('admin')}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-[#1B6B3A]/30 bg-[#E8F5EC] px-4 py-3 text-sm font-semibold text-[#1B6B3A] min-h-[48px]"
            >
              <ShieldCheck className="h-4 w-4" />
              {copy.shopkeeperLogin}
            </button>
          </div>
        )}
      </div>

      {/* Language & Install Card */}
      <div className="rounded-2xl bg-white border border-[#E0E8E2] p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#12261C]">
            <Globe className="h-4 w-4 text-[#1B6B3A]" />
            {lang === 'hi' ? 'भाषा चुनें' : 'Language'}
          </div>
          <div className="inline-flex rounded-lg bg-[#EFF4F0] p-0.5">
            <button
              type="button"
              onClick={() => onToggleLang('hi')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold min-h-[36px] ${
                lang === 'hi' ? 'bg-white text-[#1B6B3A] shadow-sm' : 'text-[#546A5E]'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold min-h-[36px] ${
                lang === 'en' ? 'bg-white text-[#1B6B3A] shadow-sm' : 'text-[#546A5E]'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <PWAInstallButton lang={lang} className="w-full justify-center" />
      </div>
    </section>
  );
};
