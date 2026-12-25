import { useEffect, useState } from 'preact/hooks';
import { buildSafeMessengerHref } from '../lib/consent.ts';
import {
  DIRECTIONS,
  DOCTORS,
  SCHEDULE_DAYS,
  type DirectionId,
} from '../data/clinicData.ts';

interface AppointmentPickerProps {
  directionId: DirectionId;
  doctorId: string;
  selectedScopeNote: string;
  highlightToken: number;
  onChangeDirection: (id: DirectionId) => void;
  onChangeDoctor: (id: string) => void;
}

export function AppointmentPicker({
  directionId,
  doctorId,
  selectedScopeNote,
  highlightToken,
  onChangeDirection,
  onChangeDoctor,
}: AppointmentPickerProps) {
  const [dayId, setDayId] = useState<string>('tue');
  const [slot, setSlot] = useState<string>('11:00');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [consentChecked, setConsentChecked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);

  useEffect(() => {
    if (highlightToken === 0) return;
    setPulseActive(true);
    const timer = setTimeout(() => setPulseActive(false), 720);
    return () => clearTimeout(timer);
  }, [highlightToken]);

  const selectedDir = DIRECTIONS.find((d) => d.id === directionId) ?? DIRECTIONS[0];
  const recommendedDoctors = DOCTORS.filter((d) => d.directions.includes(directionId));
  const selectedDoctor =
    recommendedDoctors.find((d) => d.id === doctorId) ??
    DOCTORS.find((d) => d.id === doctorId) ??
    recommendedDoctors[0] ??
    DOCTORS[0];
  const selectedDay = SCHEDULE_DAYS.find((d) => d.id === dayId) ?? SCHEDULE_DAYS[0];

  const handleSelectDirection = (id: DirectionId) => {
    onChangeDirection(id);
    const matching = DOCTORS.filter((doc) => doc.directions.includes(id));
    if (matching.length > 0 && !matching.some((doc) => doc.id === doctorId)) {
      onChangeDoctor(matching[0].id);
    }
  };

  const handleSelectDay = (nextDayId: string) => {
    setDayId(nextDayId);
    const nextDay = SCHEDULE_DAYS.find((d) => d.id === nextDayId);
    const firstFree = nextDay?.slots.find((s) => !s.busy);
    if (firstFree && !nextDay?.slots.some((s) => s.time === slot && !s.busy)) {
      setSlot(firstFree.time);
    }
  };

  const fields: Record<string, string> = {
    Направление: selectedDir.label,
    ...(selectedScopeNote ? { Объём: selectedScopeNote } : {}),
    Врач: selectedDoctor.name,
    Дата: `${selectedDay.dayLabel}, ${selectedDay.dateLabel}`,
    Время: slot,
    Имя: patientName,
    Телефон: patientPhone,
  };

  const telegramHref = buildSafeMessengerHref({
    baseHref: 'https://t.me/turs1',
    fields,
    consentChecked,
    fallbackText: 'Запрос на приём (демо «Опора»)',
  });

  const decodedPreview = (() => {
    try {
      return new URL(telegramHref).searchParams.get('text') ?? '';
    } catch {
      return '';
    }
  })();

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard?.writeText(decodedPreview);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="booking"
      aria-labelledby="booking-heading"
      class="border-t border-[var(--line)] bg-[var(--bg)] py-20 md:py-28"
    >
      <div class="opora-container">
        <div class="max-w-2xl">
          <h2
            id="booking-heading"
            class="text-2xl font-medium tracking-[-0.025em] text-[var(--ink)] md:text-4xl"
          >
            Запись за три касания
          </h2>
          <p class="mt-3 text-base leading-relaxed text-[var(--ink-2)]">
            Направление можно подставить из расчёта выше или выбрать здесь. Занятые окна отключены.
          </p>
        </div>

        <div class="mt-10 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* 3-step selection controls */}
          <div class="space-y-8 lg:col-span-7">
            <fieldset class="space-y-3">
              <legend class="tabular text-[14px] font-medium text-[var(--ink)]">
                1. Направление приёма
              </legend>
              <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {DIRECTIONS.map((item) => {
                  const active = item.id === directionId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-booking-dir={item.id}
                      aria-pressed={active}
                      onClick={() => handleSelectDirection(item.id)}
                      class={`opora-transition min-h-[44px] rounded-[8px] border px-3 text-[13px] font-medium whitespace-nowrap cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-ink)]'
                          : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset class="space-y-3">
              <legend class="tabular text-[14px] font-medium text-[var(--ink)]">
                2. Специалист
              </legend>
              <div class="flex flex-col gap-2">
                {recommendedDoctors.map((doc) => {
                  const active = doc.id === selectedDoctor.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => onChangeDoctor(doc.id)}
                      class={`opora-transition flex min-h-[72px] w-full flex-col items-start justify-center rounded-[8px] border px-4 py-3 text-left cursor-pointer ${
                        active
                          ? 'border-[var(--accent)] bg-[var(--accent-tint)] text-[var(--ink)]'
                          : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <div class="flex w-full items-baseline justify-between gap-3">
                        <span class="text-[14px] font-medium">{doc.name}</span>
                        <span class="tabular text-[13px] font-medium text-[var(--accent)] whitespace-nowrap">
                          {doc.nextSlot}
                        </span>
                      </div>
                      <span class="tabular mt-0.5 text-[13px] text-[var(--ink-2)]">
                        {doc.role} · стаж {doc.experienceYears}&nbsp;лет · {doc.languages}
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset class="space-y-3">
              <legend class="tabular text-[14px] font-medium text-[var(--ink)]">
                3. Дата и свободное окно
              </legend>

              <div class="grid grid-cols-5 gap-2">
                {SCHEDULE_DAYS.map((d) => {
                  const active = d.id === selectedDay.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => handleSelectDay(d.id)}
                      class={`opora-transition tabular flex min-h-[54px] flex-col items-center justify-center rounded-[8px] border px-1 py-1.5 cursor-pointer ${
                        active
                          ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                          : 'border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <span class="text-[13px] font-medium">{d.dayLabel}</span>
                      <span
                        class={`text-[13px] ${
                          active ? 'text-white/85' : 'text-[var(--ink-3)]'
                        }`}
                      >
                        {d.dateLabel.replace(' мая', '')}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div class="grid grid-cols-3 gap-2 pt-1 sm:grid-cols-6">
                {selectedDay.slots.map((item) => {
                  const active = item.time === slot && !item.busy;
                  return (
                    <button
                      key={item.time}
                      type="button"
                      disabled={item.busy}
                      aria-disabled={item.busy ? 'true' : undefined}
                      data-slot-time={item.time}
                      onClick={() => setSlot(item.time)}
                      class={`opora-transition tabular flex min-h-[44px] flex-col items-center justify-center rounded-[8px] border text-[13px] font-medium ${
                        item.busy
                          ? 'cursor-not-allowed border-dashed border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink-3)] line-through'
                          : active
                            ? 'cursor-pointer border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'cursor-pointer border-[var(--line)] bg-[var(--card)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <span>{item.time}</span>
                      {item.busy && <span class="sr-only">занято</span>}
                    </button>
                  );
                })}
              </div>
              <p class="text-[13px] text-[var(--ink-3)]">
                Зачёркнутые окна уже заняты в расписании и недоступны для выбора.
              </p>
            </fieldset>
          </div>

          {/* Right: 152-ФЗ guarded request card */}
          <aside class="lg:col-span-5">
            <div
              class={`rounded-[12px] border border-[var(--line)] bg-[var(--card)] p-6 ${
                pulseActive ? 'booking-highlight' : ''
              }`}
            >
              <div class="border-b border-[var(--line)] pb-4" aria-live="polite">
                <p class="text-[13px] text-[var(--ink-3)]">Выбранный визит</p>
                <p class="mt-1 text-base font-medium text-[var(--ink)]" data-testid="booking-summary-dir">
                  {selectedDir.label}
                  {selectedScopeNote ? ` (${selectedScopeNote})` : ''} · {selectedDoctor.name}
                </p>
                <p class="tabular mt-1 text-[14px] text-[var(--accent)]">
                  {selectedDay.dayLabel}, {selectedDay.dateLabel} · {slot}
                </p>
              </div>

              <div class="mt-4 space-y-3">
                <div>
                  <label
                    for="opora-name"
                    class="block text-[13px] font-medium text-[var(--ink-2)]"
                  >
                    Имя (необязательно для демо)
                  </label>
                  <input
                    id="opora-name"
                    type="text"
                    value={patientName}
                    onInput={(e) => setPatientName((e.currentTarget as HTMLInputElement).value)}
                    placeholder="Например, Ахмед"
                    autoComplete="off"
                    class="mt-1.5 min-h-[44px] w-full rounded-[8px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-3)]/75"
                  />
                </div>

                <div>
                  <label
                    for="opora-phone"
                    class="block text-[13px] font-medium text-[var(--ink-2)]"
                  >
                    Телефон (проверка защиты 152-ФЗ)
                  </label>
                  <input
                    id="opora-phone"
                    type="tel"
                    value={patientPhone}
                    onInput={(e) => setPatientPhone((e.currentTarget as HTMLInputElement).value)}
                    placeholder="+7 (900) 000-00-00"
                    autoComplete="off"
                    class="tabular mt-1.5 min-h-[44px] w-full rounded-[8px] border border-[var(--line-strong)] bg-[var(--bg)] px-3.5 text-[14px] text-[var(--ink)] placeholder:text-[var(--ink-3)]/75"
                  />
                </div>

                <label class="relative flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] p-3 text-[13px] leading-relaxed text-[var(--ink-2)]">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) =>
                      setConsentChecked((e.currentTarget as HTMLInputElement).checked)
                    }
                    class="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                  />
                  <span
                    aria-hidden="true"
                    class={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border opora-transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[var(--accent)] ${
                      consentChecked
                        ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                        : 'border-[var(--line-strong)] bg-[var(--card)]'
                    }`}
                  >
                    {consentChecked && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 12 12"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                      >
                        <path d="M2.5 6.2l2.3 2.3 4.7-5" />
                      </svg>
                    )}
                  </span>
                  <span>
                    Согласен передать имя и телефон в текст заявки{' '}
                    <span class="whitespace-nowrap">(152-ФЗ)</span>. Прототип ничего не сохраняет на сервере.
                  </span>
                </label>

                {!consentChecked && (patientName.trim() || patientPhone.trim()) && (
                  <p
                    role="status"
                    class="rounded-[8px] border border-[var(--risk)]/25 bg-[var(--risk-tint)] px-3 py-2 text-[13px] leading-relaxed text-[var(--risk)]"
                  >
                    Защита 152-ФЗ активна: имя и телефон исключены из ссылки, пока не отмечено согласие.
                  </p>
                )}

                <div class="rounded-[8px] border border-[var(--line)] bg-[var(--bg)] p-3">
                  <p class="text-[13px] text-[var(--ink-3)]">Текст, который уйдёт в Telegram:</p>
                  <pre
                    data-testid="payload-preview"
                    class="tabular mt-1.5 whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed text-[var(--ink)]"
                  >
                    {decodedPreview}
                  </pre>
                </div>

                <div class="flex flex-col gap-2 pt-1 sm:flex-row">
                  <a
                    href={telegramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="telegram-booking-link"
                    class="opora-btn-primary flex-1"
                  >
                    Отправить в Telegram
                  </a>
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    class="opora-btn-secondary"
                  >
                    {copied ? 'Скопировано' : 'Копировать'}
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
