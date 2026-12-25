import { useEffect, useRef, useState } from 'preact/hooks';
import {
  DIRECTIONS,
  DOCTORS,
  formatRange,
  type DirectionId,
} from '../data/clinicData.ts';

interface TreatmentRoadmapProps {
  activeDirection: DirectionId;
  onSelectDirection: (id: DirectionId) => void;
  onBookDirection: (directionId: DirectionId, doctorId: string, scopeLabel: string) => void;
}

export function TreatmentRoadmap({
  activeDirection,
  onSelectDirection,
  onBookDirection,
}: TreatmentRoadmapProps) {
  const [scopeByDir, setScopeByDir] = useState<Record<DirectionId, string>>({
    implant: 'single',
    veneers: 'zone4',
    ortho: 'braces',
    ct: 'jaw',
  });
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const [railProgress, setRailProgress] = useState(0.33);
  const [supportsViewTimeline, setSupportsViewTimeline] = useState(false);

  const railRef = useRef<HTMLOListElement>(null);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  const direction = DIRECTIONS.find((d) => d.id === activeDirection) ?? DIRECTIONS[0];
  const doctor = DOCTORS.find((doc) => doc.id === direction.doctorId) ?? DOCTORS[0];
  const activeScopeId = scopeByDir[direction.id];
  const scope = direction.scopes.find((s) => s.id === activeScopeId) ?? direction.scopes[0];

  const totalMin = direction.steps.reduce((sum, st) => sum + st.priceMin * scope.multiplier, 0);
  const totalMax = direction.steps.reduce((sum, st) => sum + st.priceMax * scope.multiplier, 0);

  useEffect(() => {
    setActiveStepIdx(0);
  }, [activeDirection]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cssSupported =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline: view()');
    setSupportsViewTimeline(cssSupported);

    const reduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRailProgress(1);
    }

    const nodes = stepRefs.current.filter((n): n is HTMLLIElement => n !== null);
    if (nodes.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const idx = Number(visible[0].target.getAttribute('data-step-index') ?? '0');
          if (!Number.isNaN(idx)) {
            setActiveStepIdx(idx);
          }
        }
      },
      {
        rootMargin: '-28% 0px -42% 0px',
        threshold: [0.15, 0.5, 0.85],
      }
    );

    nodes.forEach((n) => io.observe(n));

    let ticking = false;
    const updateRailScroll = () => {
      ticking = false;
      const listEl = railRef.current;
      if (!listEl) return;
      const rect = listEl.getBoundingClientRect();
      const viewportAnchor = window.innerHeight * 0.52;
      const progress = Math.max(
        0.08,
        Math.min(1, (viewportAnchor - rect.top) / Math.max(1, rect.height - 40))
      );
      if (!reduced) {
        setRailProgress(progress);
      }

      // Deterministic nearest-stage fallback when scrolling quickly
      let bestIdx = 0;
      let bestDist = Infinity;
      for (let i = 0; i < nodes.length; i += 1) {
        const nRect = nodes[i].getBoundingClientRect();
        const center = nRect.top + Math.min(nRect.height * 0.35, 64);
        const dist = Math.abs(center - viewportAnchor);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }
      setActiveStepIdx(bestIdx);
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateRailScroll);
      }
    };

    updateRailScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [activeDirection]);

  const handleTabKeyDown = (e: KeyboardEvent, idx: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (idx + delta + DIRECTIONS.length) % DIRECTIONS.length;
    onSelectDirection(DIRECTIONS[nextIdx].id);
  };

  return (
    <section
      id="plans"
      aria-labelledby="plans-heading"
      class="border-t border-[var(--line)] bg-[var(--bg)] py-20 md:py-28"
    >
      <div class="opora-container">
        <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div class="max-w-2xl">
            <h2
              id="plans-heading"
              class="text-2xl font-medium tracking-[-0.025em] text-[var(--ink)] md:text-4xl"
            >
              План лечения и смета до первого визита
            </h2>
            <p class="mt-3 text-base leading-relaxed text-[var(--ink-2)]">
              Выберите направление и объём работы. Расчёт показывает этапы, сроки восстановления и диапазон стоимости в рублях.
            </p>
          </div>
          <p class="text-[13px] text-[var(--ink-3)] whitespace-nowrap">
            Цены: демонстрационный расчёт
          </p>
        </div>

        {/* Sticky left phased-cost estimator + scrolling vertical clinical-phase rail */}
        <div
          id={`panel-${direction.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${direction.id}`}
          class="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start"
        >
          {/* Sticky left estimator summary */}
          <aside class="lg:col-span-5 lg:sticky lg:top-24">
            <div class="rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-5 md:p-6">
              {/* Direction tabs */}
              <div
                role="tablist"
                aria-label="Направления лечения"
                class="grid grid-cols-2 gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-1"
              >
                {DIRECTIONS.map((item, idx) => {
                  const isSelected = item.id === activeDirection;
                  return (
                    <button
                      key={item.id}
                      role="tab"
                      type="button"
                      id={`tab-${item.id}`}
                      aria-selected={isSelected}
                      aria-controls={`panel-${item.id}`}
                      onClick={() => onSelectDirection(item.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      class={`opora-transition flex min-h-[44px] items-center justify-center rounded-[6px] px-3 text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--card)] text-[var(--ink)] shadow-[0_1px_2px_rgba(14,26,31,0.08)]'
                          : 'bg-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Scope switcher */}
              <div class="mt-4">
                <p class="text-[13px] text-[var(--ink-3)]">Объём работы</p>
                <div
                  role="group"
                  aria-label="Объём работы"
                  class="mt-2 grid grid-cols-3 gap-1 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-1"
                >
                  {direction.scopes.map((opt) => {
                    const active = opt.id === scope.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setScopeByDir((prev) => ({ ...prev, [direction.id]: opt.id }))
                        }
                        class={`opora-transition tabular min-h-[44px] rounded-[6px] px-2 text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                            : 'bg-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div class="mt-5 border-t border-[var(--line)] pt-5">
                <div class="flex items-baseline justify-between gap-4">
                  <span class="text-[13px] text-[var(--ink-3)]">Итоговый ориентир</span>
                  <span class="tabular text-[13px] text-[var(--ink-2)]">
                    Этап {activeStepIdx + 1} из {direction.steps.length}
                  </span>
                </div>

                <p class="tabular mt-2 text-[28px] font-medium leading-[1.15] tracking-[-0.025em] text-[var(--ink)] md:text-[32px]">
                  {formatRange(totalMin, totalMax)}
                </p>
                <p class="mt-1.5 text-[14px] leading-snug text-[var(--ink-2)]">{scope.note}</p>

                <dl class="mt-5 grid grid-cols-2 gap-4 border-y border-[var(--line)] py-3.5 text-[14px]">
                  <div>
                    <dt class="text-[13px] text-[var(--ink-3)]">Общий срок</dt>
                    <dd class="tabular mt-0.5 font-medium text-[var(--ink)]">
                      {direction.totalWeeks}
                    </dd>
                  </div>
                  <div>
                    <dt class="text-[13px] text-[var(--ink-3)]">Визиты</dt>
                    <dd class="tabular mt-0.5 font-medium text-[var(--ink)]">
                      {direction.totalVisits}
                    </dd>
                  </div>
                </dl>

                {/* Specialist credentials */}
                <div class="mt-4">
                  <div class="flex items-baseline justify-between gap-3">
                    <p class="text-[14px] font-medium text-[var(--ink)]">{doctor.name}</p>
                    <span class="tabular text-[13px] font-medium text-[var(--accent)] whitespace-nowrap">
                      Ближайшее: {doctor.nextSlot}
                    </span>
                  </div>
                  <p class="tabular mt-0.5 text-[13px] text-[var(--ink-2)]">
                    {doctor.role} · стаж {doctor.experienceYears}&nbsp;лет
                  </p>
                  <p class="mt-1 text-[13px] text-[var(--ink-3)]">
                    {doctor.licenseNote} · {doctor.languages}
                  </p>
                </div>

                <button
                  type="button"
                  data-testid="book-this-plan"
                  onClick={() => onBookDirection(direction.id, doctor.id, scope.label)}
                  class="opora-btn-primary mt-5 w-full"
                >
                  Записаться на этот план
                </button>
                <p class="mt-2.5 text-[13px] leading-snug text-[var(--ink-3)]">
                  {direction.warrantyNote}. Сумма фиксируется после осмотра и КТ.
                </p>
              </div>
            </div>
          </aside>

          {/* Right: Scrolling 1px emerald vertical clinical-phase rail */}
          <div class="lg:col-span-7" key={direction.id}>
            <p class="panel-enter mb-6 max-w-xl text-base leading-relaxed text-[var(--ink-2)]">
              {direction.shortDesc}
            </p>

            <ol ref={railRef} class="clinical-rail-track space-y-6 pb-4">
              <div aria-hidden="true" class="clinical-rail-line-bg" />
              <div
                aria-hidden="true"
                class="clinical-rail-line-fill"
                data-scroll-driven={supportsViewTimeline ? 'css' : 'js'}
                style={
                  supportsViewTimeline
                    ? undefined
                    : { transform: `scaleY(${railProgress.toFixed(3)})` }
                }
              />

              {direction.steps.map((step, idx) => {
                const sMin = step.priceMin * scope.multiplier;
                const sMax = step.priceMax * scope.multiplier;
                const isCurrent = idx === activeStepIdx;
                const isReached = idx <= activeStepIdx;

                return (
                  <li
                    key={step.index}
                    ref={(el) => {
                      stepRefs.current[idx] = el;
                    }}
                    data-step-index={idx}
                    data-reached={isReached ? 'true' : 'false'}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => setActiveStepIdx(idx)}
                    class="clinical-step panel-enter relative flex gap-5 pl-0 cursor-pointer"
                  >
                    <div class="flex shrink-0 flex-col items-center pt-5">
                      <span class="clinical-rail-node" aria-hidden="true" />
                    </div>

                    <div
                      class={`opora-transition flex-1 rounded-[12px] border p-5 md:p-6 ${
                        isCurrent
                          ? 'border-[var(--accent)]/45 bg-[var(--card)]'
                          : 'border-[var(--line)] bg-[var(--bg)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <div class="flex flex-col gap-1.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                        <span
                          class={`tabular text-[13px] font-medium ${
                            isCurrent ? 'text-[var(--accent)]' : 'text-[var(--ink-3)]'
                          }`}
                        >
                          Этап {step.index} · {step.weeks}
                        </span>
                        <span class="tabular text-[14px] font-medium text-[var(--ink)] whitespace-nowrap">
                          {formatRange(sMin, sMax)}
                        </span>
                      </div>

                      <h3 class="mt-2 text-base font-medium text-[var(--ink)]">{step.title}</h3>
                      <p class="mt-2 text-[14px] leading-relaxed text-[var(--ink-2)]">
                        {step.detail}
                      </p>

                      <dl class="mt-4 grid gap-3 border-t border-[var(--line)] pt-3.5 text-[13px] sm:grid-cols-2">
                        <div>
                          <dt class="text-[var(--ink-3)]">Визиты</dt>
                          <dd class="tabular mt-0.5 font-medium text-[var(--ink)]">
                            {step.visits > 0
                              ? `${step.visits} ${
                                  step.visits === 1
                                    ? 'визит'
                                    : step.visits < 5
                                      ? 'визита'
                                      : 'визитов'
                                }`
                              : 'Без дополнительного визита'}
                          </dd>
                        </div>
                        <div>
                          <dt class="text-[var(--ink-3)]">Восстановление</dt>
                          <dd class="tabular mt-0.5 font-medium text-[var(--ink)]">
                            {step.healingWindow}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
