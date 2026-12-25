import { useEffect, useState } from 'preact/hooks';
import { readConsent, writeConsent, type ConsentLevel } from '../lib/consent.ts';

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (readConsent() === null) {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const handleChoice = (level: ConsentLevel) => {
    writeConsent(level);
    setVisible(false);
  };

  return (
    <aside
      data-cookie-banner=""
      role="region"
      aria-label="Настройки cookie"
      class="fixed inset-x-3 bottom-3 z-50 rounded-[12px] border border-[#C8D6DA] bg-white/96 p-3.5 text-[#0E1A1F] shadow-[0_8px_24px_rgba(14,26,31,0.10)] backdrop-blur-md sm:inset-x-auto sm:right-5 sm:bottom-5 sm:max-w-[760px] sm:px-4 sm:py-2.5"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <p class="text-[13px] leading-[1.4] text-[#384A52] sm:whitespace-nowrap">
          Только технические cookie, без зарубежных трекеров{' '}
          <span class="whitespace-nowrap font-medium text-[#0E1A1F]">(152-ФЗ)</span>.
        </p>

        <div class="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => handleChoice('all')}
            class="opora-btn-primary min-h-[44px] flex-1 px-4 text-[13px] sm:flex-none"
          >
            Принять
          </button>
          <button
            type="button"
            onClick={() => handleChoice('necessary')}
            class="opora-btn-secondary min-h-[44px] border-[#C8D6DA] px-3.5 text-[13px] text-[#0E1A1F]"
          >
            Только нужные
          </button>
        </div>
      </div>
    </aside>
  );
}
