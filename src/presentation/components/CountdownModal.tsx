'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  BookOpenCheck,
  CalendarClock,
  Flag,
  MoonStar,
  Plus,
  Sun,
  Timer,
  Trash2,
  X,
} from 'lucide-react';
import {
  CountdownCategory,
  CountdownEvent,
  CountdownInput,
  Locale,
} from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface CountdownModalProps {
  isOpen: boolean;
  events: CountdownEvent[];
  canEdit: boolean;
  locale: Locale;
  onClose: () => void;
  onAddEvent: (input: CountdownInput) => boolean;
  onDeleteEvent: (id: number) => void;
}

type CategoryFilter = 'all' | CountdownCategory;

export const COUNTDOWN_CATEGORY_STYLE: Record<
  CountdownCategory,
  {
    cardClass: string;
    pillClass: string;
    icon: typeof BookOpenCheck;
  }
> = {
  ujian: {
    cardClass: 'sticky-pink',
    pillClass: 'bg-[#fbcfe8] dark:bg-pink-900 text-[#2d2a26] dark:text-pink-100',
    icon: BookOpenCheck,
  },
  libur: {
    cardClass: 'sticky-yellow',
    pillClass: 'bg-[#fef08a] dark:bg-amber-900 text-[#2d2a26] dark:text-amber-100',
    icon: Sun,
  },
  nasional: {
    cardClass: 'sticky-blue',
    pillClass: 'bg-[#bae6fd] dark:bg-sky-900 text-[#2d2a26] dark:text-sky-100',
    icon: Flag,
  },
  islami: {
    cardClass: 'sticky-green',
    pillClass: 'bg-[#bbf7d0] dark:bg-emerald-900 text-[#2d2a26] dark:text-emerald-100',
    icon: MoonStar,
  },
};

export function parseLocalDateStart(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function getDaysRemaining(dateStr: string, nowMs: number): number {
  const target = parseLocalDateStart(dateStr);
  const nowDate = new Date(nowMs);
  const todayStart = new Date(
    nowDate.getFullYear(),
    nowDate.getMonth(),
    nowDate.getDate(),
    0,
    0,
    0,
    0
  );
  return Math.round((target.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatEventDate(dateStr: string, locale: Locale): string {
  const date = parseLocalDateStart(dateStr);
  return date.toLocaleDateString(locale === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getTimeParts(dateStr: string, nowMs: number) {
  const targetMs = parseLocalDateStart(dateStr).getTime();
  const diff = Math.max(0, targetMs - nowMs);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function CountdownModal({
  isOpen,
  events,
  canEdit,
  locale,
  onClose,
  onAddEvent,
  onDeleteEvent,
}: CountdownModalProps) {
  if (!isOpen) return null;

  return (
    <CountdownModalContent
      events={events}
      canEdit={canEdit}
      locale={locale}
      onClose={onClose}
      onAddEvent={onAddEvent}
      onDeleteEvent={onDeleteEvent}
    />
  );
}

function CountdownModalContent({
  events,
  canEdit,
  locale,
  onClose,
  onAddEvent,
  onDeleteEvent,
}: Omit<CountdownModalProps, 'isOpen'>) {
  const t = TRANSLATIONS[locale].countdown;
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [category, setCategory] = useState<CountdownCategory>('ujian');
  const [note, setNote] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const sortedEvents = useMemo(() => {
    return [...events]
      .map((ev) => ({
        ...ev,
        daysLeft: getDaysRemaining(ev.date, nowMs),
      }))
      .sort((a, b) => {
        const aPast = a.daysLeft < 0 ? 1 : 0;
        const bPast = b.daysLeft < 0 ? 1 : 0;
        if (aPast !== bPast) return aPast - bPast;
        return a.daysLeft - b.daysLeft;
      });
  }, [events, nowMs]);

  const filteredEvents = useMemo(() => {
    if (filter === 'all') return sortedEvents;
    return sortedEvents.filter((ev) => ev.category === filter);
  }, [sortedEvents, filter]);

  const nextUpcoming = useMemo(() => {
    return (
      filteredEvents.find((ev) => ev.daysLeft >= 0) ??
      sortedEvents.find((ev) => ev.daysLeft >= 0) ??
      null
    );
  }, [filteredEvents, sortedEvents]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onAddEvent({ title, date, category, note })) {
      setTitle('');
      setDate('');
      setNote('');
      setShowForm(false);
    }
  };

  const filterTabs: { id: CategoryFilter; label: string }[] = [
    { id: 'all', label: t.categories.all },
    { id: 'ujian', label: t.categories.ujian },
    { id: 'libur', label: t.categories.libur },
    { id: 'nasional', label: t.categories.nasional },
    { id: 'islami', label: t.categories.islami },
  ];

  const heroTime = nextUpcoming ? getTimeParts(nextUpcoming.date, nowMs) : null;
  const heroStyle = nextUpcoming
    ? COUNTDOWN_CATEGORY_STYLE[nextUpcoming.category]
    : COUNTDOWN_CATEGORY_STYLE.ujian;
  const HeroIcon = heroStyle.icon;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="scrap-card rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-[popIn_0.22s_cubic-bezier(0.175,0.885,0.32,1.275)]"
      >
        <div className="washi-tape washi-tape-teal" />

        {/* Modal Header */}
        <div className="p-4 sm:p-5 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fde047] text-[#2d2a26] border border-[#2d2a26] dark:border-[#e7decb]">
              <Timer className="w-3.5 h-3.5 shrink-0" />
              <span>{t.badge}</span>
            </span>
            <h2 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mt-1.5 leading-tight">
              {t.title}
            </h2>
            <p className="font-note text-xs sm:text-sm text-stone-700 dark:text-stone-300">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="p-2 rounded-xl bg-[#f4efe6] dark:bg-[#2a2723] hover:bg-[#fbcfe8] dark:hover:bg-pink-950 text-[#2d2a26] dark:text-[#f5f0e6] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] cursor-pointer shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-5">
          {/* Next Upcoming Event Live Ticker */}
          {nextUpcoming && heroTime && (
            <div className={`${heroStyle.cardClass} rounded-2xl p-4 sm:p-5 relative`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5">
                  <HeroIcon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.nextUpLabel}</span>
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] whitespace-nowrap">
                  {formatEventDate(nextUpcoming.date, locale)}
                </span>
              </div>

              <h3 className="font-handwriting text-2xl sm:text-3xl font-bold leading-tight">
                {nextUpcoming.title}
              </h3>
              {nextUpcoming.note && (
                <p className="font-note text-xs sm:text-sm opacity-90 mt-0.5">
                  {nextUpcoming.note}
                </p>
              )}

              {nextUpcoming.daysLeft === 0 ? (
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border-2 border-[#2d2a26] dark:border-[#e7decb] font-extrabold text-sm">
                  <CalendarClock className="w-4 h-4" />
                  <span>{t.todayBadge}</span>
                </div>
              ) : (
                <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-3.5">
                  {[
                    { val: heroTime.days, label: t.daysUnit },
                    { val: heroTime.hours, label: t.hoursUnit },
                    { val: heroTime.minutes, label: t.minutesUnit },
                    { val: heroTime.seconds, label: t.secondsUnit },
                  ].map((box) => (
                    <div
                      key={box.label}
                      className="bg-white/95 dark:bg-[#1e1c19]/95 text-[#2d2a26] dark:text-[#f5f0e6] rounded-xl p-2 sm:p-2.5 border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] text-center"
                    >
                      <div className="font-handwriting text-2xl sm:text-3xl font-bold leading-none tabular-nums">
                        {String(box.val).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wide opacity-75 mt-1">
                        {box.label}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Filter Pills + Add Button */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              {filterTabs.map((tab) => {
                const isSelected = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 border-[#2d2a26] dark:border-[#e7decb] transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#2d2a26] text-[#fde047] dark:bg-[#fde047] dark:text-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]'
                        : 'bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] hover:bg-stone-100 dark:hover:bg-[#332c22]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {canEdit && (
              <button
                type="button"
                onClick={() => setShowForm((prev) => !prev)}
                className="px-3 py-1.5 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] text-xs font-bold border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{t.addBtn}</span>
              </button>
            )}
          </div>

          {/* Add Custom Event Form */}
          {canEdit && showForm && (
            <form
              onSubmit={handleSubmit}
              className="bg-[#f4efe6] dark:bg-[#171512] p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb] grid grid-cols-1 sm:grid-cols-12 gap-2.5"
            >
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.titlePlaceholder}
                required
                className="sm:col-span-5 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6]"
              />
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CountdownCategory)}
                className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm font-semibold text-[#2d2a26] dark:text-[#f5f0e6]"
              >
                <option value="ujian">{t.categories.ujian}</option>
                <option value="libur">{t.categories.libur}</option>
                <option value="nasional">{t.categories.nasional}</option>
                <option value="islami">{t.categories.islami}</option>
              </select>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={t.notePlaceholder}
                className="sm:col-span-8 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <div className="sm:col-span-4 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-bold py-2 px-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm cursor-pointer"
                >
                  {t.saveBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
              </div>
            </form>
          )}

          {/* Event List */}
          {filteredEvents.length === 0 ? (
            <div className="p-6 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-base text-stone-600 dark:text-stone-400">
              {t.emptyCategory}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredEvents.map((ev) => {
                const style = COUNTDOWN_CATEGORY_STYLE[ev.category];
                const Icon = style.icon;
                const isPast = ev.daysLeft < 0;
                const isToday = ev.daysLeft === 0;

                return (
                  <div
                    key={ev.id}
                    className={`min-w-0 overflow-hidden p-3.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] flex flex-col justify-between gap-2 ${
                      isPast
                        ? 'bg-stone-100 dark:bg-[#1b1916] opacity-70'
                        : 'bg-[#fffdf9] dark:bg-[#24211d]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-[#2d2a26] dark:border-[#e7decb] ${style.pillClass}`}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span>{t.categories[ev.category]}</span>
                      </span>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`whitespace-nowrap px-2 py-0.5 rounded-lg text-xs font-extrabold border border-[#2d2a26] dark:border-[#e7decb] ${
                            isToday
                              ? 'bg-[#bbf7d0] text-emerald-950'
                              : isPast
                                ? 'bg-stone-200 dark:bg-stone-800 text-stone-600 dark:text-stone-400'
                                : 'bg-[#fde047] text-[#2d2a26]'
                          }`}
                        >
                          {isToday
                            ? t.todayBadge
                            : isPast
                              ? t.passedBadge
                              : t.daysLeftBadge(ev.daysLeft)}
                        </span>

                        {canEdit && (
                          <button
                            type="button"
                            onClick={() => onDeleteEvent(ev.id)}
                            aria-label={`${t.deleteAria} ${ev.title}`}
                            className="p-1 rounded-md bg-[#f4efe6] dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6] break-words">
                        {ev.title}
                      </h4>
                      <p className="font-note text-xs font-semibold text-stone-600 dark:text-stone-400 mt-0.5">
                        {formatEventDate(ev.date, locale)}
                        {ev.note ? ` • ${ev.note}` : ''}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
