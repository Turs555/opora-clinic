import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import { ResponsivePicture } from './ResponsivePicture.tsx';
import { MODEL_SPECS } from '../data/clinicData.ts';

const DETENTS = [0, 50, 100] as const;
const SNAP_RADIUS = 5.5;

function clamp(val: number): number {
  return Math.max(0, Math.min(100, val));
}

function findDetent(value: number, radius = SNAP_RADIUS): number | null {
  for (const d of DETENTS) {
    if (Math.abs(value - d) <= radius) return d;
  }
  return null;
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function CastCompareSlider() {
  const [pos, setPos] = useState(50);
  const [dragging, setDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const beforeLayerRef = useRef<HTMLDivElement>(null);
  const reticleLineRef = useRef<HTMLDivElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  const currentPosRef = useRef(50);
  const targetPosRef = useRef(50);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const lastDragXRef = useRef(0);
  const lastDragTimeRef = useRef(0);
  const dragVelocityRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef(0);

  const applyVisuals = useCallback((value: number) => {
    const clamped = clamp(value);
    const pct = `${clamped.toFixed(2)}%`;
    if (beforeLayerRef.current) {
      beforeLayerRef.current.style.clipPath = `inset(0 ${(100 - clamped).toFixed(2)}% 0 0)`;
    }
    if (reticleLineRef.current) {
      reticleLineRef.current.style.left = pct;
    }
    if (readoutRef.current) {
      readoutRef.current.textContent = `${Math.round(clamped)}%`;
    }
  }, []);

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const commitPosition = useCallback(
    (next: number) => {
      const clamped = clamp(next);
      currentPosRef.current = clamped;
      targetPosRef.current = clamped;
      velocityRef.current = 0;
      applyVisuals(clamped);
      setPos(Math.round(clamped));
    },
    [applyVisuals]
  );

  // Critically-damped Swiss optical glide (zero overshoot / bounce). Stops cleanly when settled.
  const tick = useCallback(
    (now: number) => {
      const dtRaw = lastFrameTimeRef.current ? (now - lastFrameTimeRef.current) / 1000 : 1 / 60;
      const dt = Math.min(dtRaw, 0.05);
      lastFrameTimeRef.current = now;

      const x = currentPosRef.current;
      const target = targetPosRef.current;
      let v = velocityRef.current;

      // Critically damped spring: omega^2 * (target - x) - 2 * omega * v
      const omega = draggingRef.current ? 32 : 16.5;
      const accel = omega * omega * (target - x) - 2 * omega * v;
      v += accel * dt;
      const nextX = clamp(x + v * dt);

      currentPosRef.current = nextX;
      velocityRef.current = v;
      applyVisuals(nextX);

      const settled =
        !draggingRef.current &&
        Math.abs(target - nextX) < 0.04 &&
        Math.abs(v) < 0.05;

      if (settled) {
        currentPosRef.current = target;
        velocityRef.current = 0;
        applyVisuals(target);
        setPos(Math.round(target));
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    },
    [applyVisuals]
  );

  const ensureRaf = useCallback(() => {
    if (rafRef.current === null) {
      lastFrameTimeRef.current = performance.now();
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [tick]);

  const animateTo = useCallback(
    (nextTarget: number, initialVelocity = 0) => {
      const clamped = clamp(nextTarget);
      if (prefersReducedMotion()) {
        stopRaf();
        commitPosition(clamped);
        return;
      }
      targetPosRef.current = clamped;
      if (initialVelocity !== 0) {
        velocityRef.current = initialVelocity;
      }
      ensureRaf();
    },
    [commitPosition, ensureRaf, stopRaf]
  );

  useEffect(() => {
    return () => {
      stopRaf();
    };
  }, [stopRaf]);

  const pointerToPercent = (clientX: number): number => {
    const el = stageRef.current;
    if (!el) return currentPosRef.current;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return currentPosRef.current;
    return clamp(((clientX - rect.left) / rect.width) * 100);
  };

  const handlePointerDown = (e: PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    draggingRef.current = true;
    setDragging(true);
    const pct = pointerToPercent(e.clientX);
    lastDragXRef.current = pct;
    lastDragTimeRef.current = performance.now();
    dragVelocityRef.current = 0;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    animateTo(pct);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!draggingRef.current) return;
    const now = performance.now();
    const pct = pointerToPercent(e.clientX);
    const dt = Math.max(0.008, (now - lastDragTimeRef.current) / 1000);
    const rawVel = (pct - lastDragXRef.current) / dt;
    // Clamp inertial velocity so optical glide stays calm and surgical
    dragVelocityRef.current = Math.max(-120, Math.min(120, rawVel));
    lastDragXRef.current = pct;
    lastDragTimeRef.current = now;

    // Gentle magnetic detent resistance near 0%, 50%, 100%
    const nearDetent = findDetent(pct, 2.2);
    const guided = nearDetent !== null ? nearDetent + (pct - nearDetent) * 0.35 : pct;
    targetPosRef.current = guided;
    if (prefersReducedMotion()) {
      commitPosition(guided);
    } else {
      ensureRaf();
    }
  };

  const finishDrag = () => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    setDragging(false);

    const projected = clamp(targetPosRef.current + dragVelocityRef.current * 0.032);
    const snap = findDetent(projected, SNAP_RADIUS);
    const finalTarget = snap !== null ? snap : projected;
    setPos(Math.round(finalTarget));
    animateTo(finalTarget, dragVelocityRef.current * 0.22);
  };

  const handleRangeChange = (e: Event) => {
    const val = Number((e.currentTarget as HTMLInputElement).value);
    // Immediate snap on keyboard/range repeat for crisp responsiveness
    stopRaf();
    commitPosition(val);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopRaf();
      commitPosition(currentPosRef.current - step);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopRaf();
      commitPosition(currentPosRef.current + step);
    } else if (e.key === 'Home') {
      e.preventDefault();
      stopRaf();
      commitPosition(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      stopRaf();
      commitPosition(100);
    }
  };

  const handlePresetClick = (val: number) => {
    setPos(val);
    animateTo(val, 0);
  };

  return (
    <section
      id="compare"
      aria-labelledby="compare-heading"
      class="border-t border-[var(--line)] bg-[var(--surface)] py-20 md:py-28"
    >
      <div class="opora-container">
        <div class="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Optical Reticle Before/After Stage */}
          <div class="lg:col-span-7">
            <div
              class="rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-2.5 sm:p-3.5"
              data-testid="compare-frame"
            >
              <div
                ref={stageRef}
                data-dragging={dragging ? 'true' : 'false'}
                class="compare-stage"
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={finishDrag}
                onPointerCancel={finishDrag}
              >
                {/* Base layer: cool porcelain-ceramic restoration */}
                <ResponsivePicture
                  desktopAvif="./images/after-model.avif"
                  desktopWebp="./images/after-model.webp"
                  mobileAvif="./images/after-model-640.avif"
                  mobileWebp="./images/after-model-640.webp"
                  alt="Лабораторная керамическая модель зубной дуги после реставрации"
                  width={960}
                  height={720}
                  priority={false}
                />

                {/* Clipped top layer: chalky plaster cast */}
                <div
                  ref={beforeLayerRef}
                  class="compare-before-layer"
                  style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
                >
                  <ResponsivePicture
                    desktopAvif="./images/before-model.avif"
                    desktopWebp="./images/before-model.webp"
                    mobileAvif="./images/before-model-640.avif"
                    mobileWebp="./images/before-model-640.webp"
                    alt="Исходный гипсовый слепок зубной дуги до реставрации"
                    width={960}
                    height={720}
                    priority={false}
                  />
                </div>

                {/* Synced native range input for full keyboard & screen-reader parity */}
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={pos}
                  aria-label="Сравнение лабораторной модели до и после"
                  aria-valuetext={`Показано ${pos}% слепка и ${100 - pos}% керамики`}
                  class="compare-range-input"
                  onInput={handleRangeChange}
                  onKeyDown={handleKeyDown}
                />

                {/* 1px surgical hairline + frosted circular optical reticle loupe */}
                <div
                  ref={reticleLineRef}
                  aria-hidden="true"
                  class="compare-reticle-line"
                  style={{ left: `${pos}%` }}
                >
                  <div class="compare-reticle-hit">
                    <div class="compare-reticle-ring">
                      <span class="compare-reticle-dot" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Unboxed calibrated lab readout & segmented detents */}
              <div class="mt-3 flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
                <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px]">
                  <span class="font-medium text-[var(--ink)]">До: слепок</span>
                  <span class="font-medium text-[var(--accent)]">После: керамика</span>
                  <span class="tabular text-[var(--ink-3)]" data-testid="reticle-readout">
                    <span ref={readoutRef} class="font-medium text-[var(--ink)]">
                      {pos}%
                    </span>{' '}
                    · допуск до 0,04&nbsp;мм
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Фиксированные точки сравнения"
                  class="inline-flex shrink-0 overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-0.5"
                >
                  {[
                    { val: 100, label: 'Слепок' },
                    { val: 50, label: '50 / 50' },
                    { val: 0, label: 'Керамика' },
                  ].map((preset) => (
                    <button
                      key={preset.val}
                      type="button"
                      onClick={() => handlePresetClick(preset.val)}
                      class={`opora-transition tabular min-h-[44px] min-w-[44px] rounded-[6px] px-3 text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                        pos === preset.val
                          ? 'bg-[var(--card)] text-[var(--ink)] shadow-[0_1px_2px_rgba(14,26,31,0.08)]'
                          : 'bg-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Explanation & optical specifications */}
          <div class="lg:col-span-5">
            <h2
              id="compare-heading"
              class="text-2xl font-medium tracking-[-0.025em] text-[var(--ink)] md:text-4xl"
            >
              Прилегание на лабораторной модели
            </h2>
            <p class="mt-4 text-base leading-relaxed text-[var(--ink-2)]">
              Ведите оптическую метку мышью, пальцем или стрелками клавиатуры. Метка мягко фиксируется в точках 0%, 50% и 100%.
            </p>
            <p class="mt-3 text-[13px] leading-relaxed text-[var(--ink-3)]">
              Лабораторная модель зубной дуги, совмещённая по одной точке съёмки. На сайте нет фотографий пациентов и гарантий одинакового клинического результата.
            </p>

            <dl class="mt-7 divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {MODEL_SPECS.map((spec) => (
                <div
                  key={spec.label}
                  class="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4"
                >
                  <dt class="text-[14px] text-[var(--ink-2)]">{spec.label}</dt>
                  <dd class="tabular text-[13px] font-medium text-[var(--ink)] sm:text-right">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
