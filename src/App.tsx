import { useEffect, useState } from 'preact/hooks';
import { AppointmentPicker } from './components/AppointmentPicker.tsx';
import { CastCompareSlider } from './components/CastCompareSlider.tsx';
import { CookieConsent } from './components/CookieConsent.tsx';
import { ResponsivePicture } from './components/ResponsivePicture.tsx';
import { TreatmentRoadmap } from './components/TreatmentRoadmap.tsx';
import { COMPLIANCE_ITEMS, type DirectionId } from './data/clinicData.ts';

export function App() {
  const [directionId, setDirectionId] = useState<DirectionId>('implant');
  const [doctorId, setDoctorId] = useState<string>('galaev');
  const [selectedScopeNote, setSelectedScopeNote] = useState<string>('');
  const [highlightToken, setHighlightToken] = useState<number>(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Deterministic QA screenshot readiness hook
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (!params.get('screenshot')) return;
    const markReady = async () => {
      try {
        await document.fonts.ready;
      } catch {
        // ignore
      }
      const eagerImgs = Array.from(
        document.querySelectorAll('img[loading="eager"]')
      ) as HTMLImageElement[];
      await Promise.all(
        eagerImgs.map((img) =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>((resolve) => {
                img.addEventListener('load', () => resolve(), { once: true });
                img.addEventListener('error', () => resolve(), { once: true });
              })
        )
      );
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.body.id = 'screenshot-ready';
        })
      );
    };
    markReady();
  }, []);

  const handleBookDirection = (nextDir: DirectionId, nextDoc: string, scopeLabel: string) => {
    setDirectionId(nextDir);
    setDoctorId(nextDoc);
    setSelectedScopeNote(scopeLabel);
    setHighlightToken((n) => n + 1);
    if (typeof document !== 'undefined') {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div class="min-h-[100svh] bg-[var(--bg)] text-[var(--ink)]">
      {/* Borderless transparent header over y=0 reception, solid porcelain on scroll */}
      <header
        class={`fixed inset-x-0 top-0 z-40 opora-transition ${
          scrolled
            ? 'border-b border-[var(--line)] bg-[#F7FAFB]'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <div class="opora-container flex h-16 items-center justify-between gap-4">
          <a
            href="#top"
            class="opora-transition inline-flex min-h-[44px] items-center gap-2.5 text-[15px] font-semibold tracking-[-0.01em] text-[var(--ink)] no-underline whitespace-nowrap"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              class="shrink-0 text-[var(--accent)]"
            >
              <circle cx="12" cy="12" r="8.5" stroke="currentColor" stroke-width="1.6" />
              <line x1="12" y1="2.5" x2="12" y2="21.5" stroke="currentColor" stroke-width="1.2" />
              <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="currentColor" stroke-width="1.2" />
            </svg>
            <span>Опора</span>
          </a>

          <nav aria-label="Основная навигация" class="hidden items-center gap-7 md:flex">
            <a
              href="#plans"
              class="opora-transition inline-flex min-h-[44px] items-center text-[14px] text-[var(--ink-2)] no-underline hover:text-[var(--ink)] whitespace-nowrap"
            >
              Планы
            </a>
            <a
              href="#compare"
              class="opora-transition inline-flex min-h-[44px] items-center text-[14px] text-[var(--ink-2)] no-underline hover:text-[var(--ink)] whitespace-nowrap"
            >
              Модель
            </a>
            <a
              href="#booking"
              class="opora-transition inline-flex min-h-[44px] items-center text-[14px] text-[var(--ink-2)] no-underline hover:text-[var(--ink)] whitespace-nowrap"
            >
              Запись
            </a>
            <a
              href="#compliance"
              class="opora-transition inline-flex min-h-[44px] items-center text-[14px] text-[var(--ink-2)] no-underline hover:text-[var(--ink)] whitespace-nowrap"
            >
              Лицензия
            </a>
          </nav>

          <a href="#booking" class="opora-btn-primary">
            Записаться
          </a>
        </div>
      </header>

      <main id="top">
        {/* Full-bleed y=0 museum-white architectural reception (zero 50/50 split) */}
        <section class="relative flex min-h-[100svh] w-full items-start overflow-hidden bg-[var(--surface)] lg:items-center">
          <ResponsivePicture
            desktopAvif="./images/hero-clinic-desktop.avif"
            desktopWebp="./images/hero-clinic-desktop.webp"
            mobileAvif="./images/hero-clinic-mobile.avif"
            mobileWebp="./images/hero-clinic-mobile.webp"
            alt="Светлая приёмная стоматологической клиники «Опора» со стойкой из холодного камня и эвкалиптом"
            width={1400}
            height={788}
            priority={true}
            sizes="100vw"
            pictureClassName="pointer-events-none absolute inset-0 block h-full w-full"
            className="block h-full w-full object-cover object-[42%_22%] lg:scale-x-[-1] lg:object-center"
          />

          {/* Soft optical scrim keeping obsidian headline crystal clear of eucalyptus */}
          <div aria-hidden="true" class="hero-scrim pointer-events-none absolute inset-0" />

          <div class="opora-container relative z-10 pt-24 pb-16 lg:py-24">
            <div class="max-w-[460px] xl:max-w-[500px]">
              <h1
                data-cover-title=""
                class="text-[clamp(2.2rem,3.9vw,3.45rem)] font-medium leading-[1.04] tracking-[-0.03em] text-[var(--ink)]"
              >
                Стоматология со сметой до начала лечения
              </h1>
              <p class="mt-5 max-w-[40ch] text-base leading-relaxed text-[var(--ink-2)]">
                Поэтапные планы по имплантации, винирам, ортодонтии и КЛКТ. Защита данных по 152-ФЗ встроена в запись.
              </p>
              <div class="mt-8">
                <a href="#plans" data-primary-cta="" class="opora-btn-primary">
                  Рассчитать план лечения
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Scroll-Tracked Vertical Clinical-Phase Diagnostic Rail + Sticky Estimator */}
        <TreatmentRoadmap
          activeDirection={directionId}
          onSelectDirection={(id) => {
            setDirectionId(id);
            setSelectedScopeNote('');
            const match: Record<DirectionId, string> = {
              implant: 'galaev',
              veneers: 'bekova',
              ortho: 'kostoev',
              ct: 'morozova',
            };
            setDoctorId(match[id]);
          }}
          onBookDirection={handleBookDirection}
        />

        {/* Damped Optical-Reticle Before/After Ceramic Arch Loupe */}
        <CastCompareSlider />

        {/* Contextual Pre-Selected 3-Step Booking Flow */}
        <AppointmentPicker
          directionId={directionId}
          doctorId={doctorId}
          selectedScopeNote={selectedScopeNote}
          highlightToken={highlightToken}
          onChangeDirection={(id) => {
            setDirectionId(id);
            setSelectedScopeNote('');
          }}
          onChangeDoctor={setDoctorId}
        />

        {/* License & 152-FZ compliance */}
        <section
          id="compliance"
          aria-labelledby="compliance-heading"
          class="border-t border-[var(--line)] bg-[var(--surface)] py-20 md:py-24"
        >
          <div class="opora-container">
            <div class="grid gap-10 lg:grid-cols-12">
              <div class="lg:col-span-5">
                <h2
                  id="compliance-heading"
                  class="text-2xl font-medium tracking-[-0.025em] text-[var(--ink)] md:text-3xl"
                >
                  Лицензия и защита данных
                </h2>
                <p class="mt-3 text-[14px] leading-relaxed text-[var(--ink-2)]">
                  Вымышленные реквизиты клиники для демонстрации структуры: адрес, лицензия, политика 152-ФЗ и локальная сборка без зарубежных шрифтов и трекеров.
                </p>
                <p class="mt-5 text-[14px] font-medium text-[var(--ink)]">
                  Владикавказ, ул. Парковая, 14 ·{' '}
                  <span class="whitespace-nowrap">демо&#8209;адрес</span>
                </p>
                <p class="mt-2 text-[13px] text-[var(--accent)]">
                  0 Google Fonts · Аналитика после согласия · Локальный хостинг РФ
                </p>
              </div>

              <div class="lg:col-span-7">
                <dl class="divide-y divide-[var(--line)] rounded-[12px] border border-[var(--line)] bg-[var(--card)]">
                  {COMPLIANCE_ITEMS.map((item) => (
                    <div
                      key={item.code}
                      class="grid gap-1.5 px-5 py-4 sm:grid-cols-[88px_180px_1fr] sm:items-baseline sm:gap-4"
                    >
                      <span class="tabular text-[13px] font-medium text-[var(--accent)]">
                        {item.code}
                      </span>
                      <dt class="text-[14px] font-medium text-[var(--ink)]">{item.label}</dt>
                      <dd class="text-[14px] text-[var(--ink-2)]">{item.value}</dd>
                    </div>
                  ))}
                </dl>
                <p class="mt-3 text-[13px] leading-relaxed text-[var(--ink-3)]">
                  Имеются противопоказания. Необходима консультация специалиста.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer class="border-t border-[var(--line)] bg-[var(--bg)] py-8">
        <div class="opora-container flex flex-col gap-3 text-[13px] text-[var(--ink-3)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="font-medium text-[var(--ink)]">Опора: стоматология и 3D-диагностика</p>
            <p class="mt-0.5">
              Концепт · живой прототип · разработка @turs1 · ЛО-XX · Владикавказ, ул. Парковая, 14 ·{' '}
              <span class="whitespace-nowrap">демо&#8209;адрес</span>
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-3">
            <a
              href="https://t.me/turs1"
              target="_blank"
              rel="noopener noreferrer"
              class="opora-transition inline-flex min-h-[44px] items-center px-2 font-medium text-[var(--ink)] no-underline hover:text-[var(--accent)]"
            >
              t.me/turs1
            </a>
          </div>
        </div>
      </footer>

      <CookieConsent />
    </div>
  );
}
