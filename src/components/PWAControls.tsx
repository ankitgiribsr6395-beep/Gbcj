import React, { useState } from 'react';
import { Download, Share, PlusSquare, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import type { Language } from '../types/store';
import { t } from '../lib/i18n';

interface PWAInstallButtonProps {
  lang: Language;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, className = '' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const copy = t(lang);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className={`inline-flex items-center gap-2 rounded-lg border border-[#1B6B3A]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B6B3A] hover:bg-[#E8F5EC] transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${className}`}
      >
        <Download className="h-3.5 w-3.5" />
        {copy.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-2 rounded-lg border border-[#1B6B3A]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#1B6B3A] hover:bg-[#E8F5EC] transition-colors whitespace-nowrap shrink-0 min-h-[40px] ${className}`}
        >
          <Download className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'iPhone पर इंस्टॉल करें' : 'Install on iPhone'}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#E0E8E2]">
              <div className="flex items-start justify-between gap-4">
                <h3 className="text-lg font-semibold text-[#12261C]">
                  {lang === 'hi' ? 'iPhone / iPad पर ऐप जोड़ें' : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close"
                  className="p-2 -m-2 text-[#546A5E] hover:text-[#12261C] min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <ol className="mt-4 space-y-3 text-sm text-[#314A3D]">
                <li className="flex items-center gap-3">
                  <Share className="h-5 w-5 text-[#1B6B3A] shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? 'Safari में नीचे Share बटन दबाएँ।'
                      : 'Tap the Share button in Safari toolbar.'}
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <PlusSquare className="h-5 w-5 text-[#1B6B3A] shrink-0" />
                  <span>
                    {lang === 'hi'
                      ? 'नीचे स्क्रॉल कर "Add to Home Screen" चुनें।'
                      : 'Scroll down and tap "Add to Home Screen".'}
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 w-full rounded-xl bg-[#1B6B3A] py-2.5 text-sm font-semibold text-white hover:bg-[#14532D] min-h-[44px]"
              >
                {lang === 'hi' ? 'समझ गया' : 'Got it'}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Language }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  const copy = t(lang);

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 md:bottom-4 left-4 right-4 md:right-auto z-50 flex items-center gap-2 rounded-xl bg-[#92400E] px-4 py-2.5 text-xs font-medium text-white shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      <span>{copy.offlineBanner}</span>
    </div>
  );
};
