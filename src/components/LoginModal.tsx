import React, { useState } from 'react';
import { ShieldCheck, User, X, AlertCircle } from 'lucide-react';
import type { Language, LoginIntent } from '../types/store';
import { t } from '../lib/i18n';
import { signInWithGooglePopup, signOutUser } from '../lib/firebase';

interface LoginModalProps {
  open: boolean;
  initialIntent: LoginIntent;
  lang: Language;
  isAdmin: boolean;
  userEmail?: string | null;
  onClose: () => void;
  onSignedIn: (intent: LoginIntent) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  open,
  initialIntent,
  lang,
  isAdmin,
  userEmail,
  onClose,
  onSignedIn,
}) => {
  const [intent, setIntent] = useState<LoginIntent>(initialIntent);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const copy = t(lang);

  React.useEffect(() => {
    setIntent(initialIntent);
    setError('');
  }, [initialIntent, open]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGooglePopup();
      onSignedIn(intent);
      onClose();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setError(
          lang === 'hi'
            ? 'लॉगिन विंडो बंद हो गई। कृपया फिर से प्रयास करें।'
            : 'Sign-in window was closed. Please try again.'
        );
      } else {
        setError(
          lang === 'hi'
            ? 'लॉगिन करने में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Unable to sign in right now. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl bg-white border border-[#E0E8E2] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E0E8E2]">
          <h2 className="text-lg font-semibold text-[#12261C]">
            {lang === 'hi' ? 'अपना खाता चुनें' : 'Choose Account Type'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-[#546A5E] hover:text-[#12261C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Segmented Role Tabs */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EFF4F0]">
            <button
              type="button"
              onClick={() => {
                setIntent('customer');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all min-h-[42px] whitespace-nowrap ${
                intent === 'customer'
                  ? 'bg-white text-[#1B6B3A] shadow-sm'
                  : 'text-[#546A5E] hover:text-[#12261C]'
              }`}
            >
              <User className="h-4 w-4 shrink-0" />
              {copy.customerLogin}
            </button>
            <button
              type="button"
              onClick={() => {
                setIntent('admin');
                setError('');
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-lg py-2.5 px-3 text-xs sm:text-sm font-semibold transition-all min-h-[42px] whitespace-nowrap ${
                intent === 'admin'
                  ? 'bg-white text-[#1B6B3A] shadow-sm'
                  : 'text-[#546A5E] hover:text-[#12261C]'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0" />
              {copy.shopkeeperLogin}
            </button>
          </div>

          <div className="mt-5 rounded-xl bg-[#F8FAF8] border border-[#E0E8E2] p-4">
            {intent === 'customer' ? (
              <>
                <h3 className="text-base font-semibold text-[#12261C]">
                  {lang === 'hi' ? 'किसान / ग्राहक लॉगिन' : 'Farmer / Customer Account'}
                </h3>
                <p className="mt-1.5 text-sm text-[#546A5E] leading-relaxed">
                  {lang === 'hi'
                    ? 'अपनी शॉपिंग कार्ट सेव करें, ऑनलाइन या Cash on Delivery से ऑर्डर करें और डिलीवरी की लाइव ट्रैकिंग देखें।'
                    : 'Save your shopping cart, place Online or Cash on Delivery orders, and track your delivery live across India.'}
                </p>
              </>
            ) : (
              <>
                <h3 className="text-base font-semibold text-[#12261C]">
                  {lang === 'hi' ? 'दुकानदार / एडमिन लॉगिन' : 'Shopkeeper / Admin Portal'}
                </h3>
                <p className="mt-1.5 text-sm text-[#546A5E] leading-relaxed">
                  {lang === 'hi'
                    ? 'प्रोडक्ट जोड़ें, कीमत और स्टॉक अपडेट करें, और ग्राहकों के ऑर्डर की स्थिति (Confirmed, Shipped, Delivered) बदलें।'
                    : 'Add products, manage prices and inventory, and update customer order fulfillment status.'}
                </p>
                {userEmail && !isAdmin && (
                  <div className="mt-3 flex items-start gap-2 rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
                    <span>
                      {lang === 'hi'
                        ? `वर्तमान खाता (${userEmail}) ग्राहक खाता है। एडमिन पैनल के लिए अधिकृत दुकानदार Google खाते से लॉगिन करें।`
                        : `Current account (${userEmail}) is a customer account. Sign in with the authorized shopkeeper Google account for Admin access.`}
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-800">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => void handleGoogleSignIn()}
            className="mt-5 w-full inline-flex items-center justify-center gap-3 rounded-xl bg-[#1B6B3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#14532D] disabled:opacity-60 transition-colors min-h-[48px]"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1H12v2.9h5.35c-.23 1.48-1.66 4.35-5.35 4.35-3.22 0-5.85-2.67-5.85-5.95S8.78 6.45 12 6.45c1.83 0 3.06.78 3.76 1.45l2.57-2.48C16.68 3.88 14.54 3 12 3 7.03 3 3 7.03 3 12s4.03 9 9 9c5.2 0 8.64-3.65 8.64-8.8 0-.59-.06-1.04-.29-1.1z"
              />
            </svg>
            {loading
              ? lang === 'hi'
                ? 'लॉगिन हो रहा है...'
                : 'Signing in...'
              : intent === 'admin'
              ? lang === 'hi'
                ? 'Google से दुकानदार लॉगिन करें'
                : 'Sign in as Shopkeeper with Google'
              : lang === 'hi'
              ? 'Google से ग्राहक लॉगिन करें'
              : 'Sign in as Customer with Google'}
          </button>

          {userEmail && (
            <button
              type="button"
              onClick={() => {
                void signOutUser();
                onClose();
              }}
              className="mt-3 w-full rounded-xl border border-[#E0E8E2] bg-white px-4 py-2.5 text-sm font-medium text-[#546A5E] hover:bg-[#F8FAF8] min-h-[44px]"
            >
              {copy.logout} ({userEmail})
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
