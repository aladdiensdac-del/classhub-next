'use client';

import { CSSProperties, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  BatteryLow,
  BookOpen,
  BrushCleaning,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  Coffee,
  Flame,
  Lock,
  MessageSquareHeart,
  NotebookPen,
  Pencil,
  PencilLine,
  Pin,
  Plus,
  Send,
  Shirt,
  Smile,
  Sparkles,
  Sun,
  Timer,
  Trash2,
  X,
  Zap,
} from 'lucide-react';
import {
  CountdownEvent,
  DayName,
  Locale,
  MoodCheckIn,
  MoodType,
  ScheduleItem,
  ShoutoutInput,
  ShoutoutItem,
  StickyColorVariant,
  StudentItem,
  TaskItem,
  WeeklySchedule,
} from '@/domain/entities/classHub';
import { getDateLabelForDay, getNextDay, getPrevDay } from '@/domain/services/formatters';
import {
  getDayLabel,
  TRANSLATIONS,
  translateTag,
  translateUniform,
} from '@/domain/services/i18n';
import { SubjectTagIcon, stripLeadingEmoji } from '@/presentation/components/ClassHubIcons';
import {
  COUNTDOWN_CATEGORY_STYLE,
  formatEventDate,
  getDaysRemaining,
} from '@/presentation/components/CountdownModal';

interface BerandaTabProps {
  currentDay: DayName;
  schedule: WeeklySchedule;
  tasks: TaskItem[];
  students: StudentItem[];
  countdownEvents: CountdownEvent[];
  xp: number;
  moodCheckIns: MoodCheckIn[];
  shoutouts: ShoutoutItem[];
  userEmail: string;
  canEdit: boolean;
  canEditPiketSchedule: boolean;
  locale: Locale;
  mounted: boolean;
  nowMs: number;
  onChangeDay: (day: DayName) => void;
  onOpenCountdown: () => void;
  onTogglePiket: (index: number) => void;
  onAddPiketMember: (name: string) => boolean;
  onUpdatePiketMember: (index: number, name: string) => boolean;
  onDeletePiketMember: (index: number) => void;
  onAddScheduleItem: (day: DayName, item: ScheduleItem) => boolean;
  onUpdateScheduleItem: (day: DayName, index: number, item: ScheduleItem) => boolean;
  onDeleteScheduleItem: (day: DayName, index: number) => void;
  onAddTask: (subject: string, desc: string, deadline: string) => boolean;
  onToggleTask: (id: number) => void;
  onDeleteTask: (id: number) => void;
  onSubmitMood: (date: string, mood: MoodType) => boolean;
  onAddShoutout: (input: ShoutoutInput) => boolean;
  onDeleteShoutout: (id: number) => void;
}

const CARD_BG_MAP: Record<ScheduleItem['colorVariant'], string> = {
  yellow: 'bg-[#fef08a] dark:bg-[#3f3312] text-[#2d2a26] dark:text-[#fef08a]',
  blue: 'bg-[#bae6fd] dark:bg-[#163244] text-[#2d2a26] dark:text-[#bae6fd]',
  pink: 'bg-[#fbcfe8] dark:bg-[#421c30] text-[#2d2a26] dark:text-[#fbcfe8]',
  green: 'bg-[#bbf7d0] dark:bg-[#153624] text-[#2d2a26] dark:text-[#bbf7d0]',
};

const STICKY_CLASS_MAP: Record<StickyColorVariant, string> = {
  yellow: 'sticky-yellow',
  blue: 'sticky-blue',
  pink: 'sticky-pink',
  green: 'sticky-green',
};

const MOOD_META: Record<
  MoodType,
  { icon: typeof Flame; activeClass: string; badgeClass: string }
> = {
  semangat: {
    icon: Flame,
    activeClass: 'bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26]',
    badgeClass: 'bg-[#fef08a] dark:bg-amber-950 text-amber-900 dark:text-amber-200',
  },
  senang: {
    icon: Smile,
    activeClass: 'bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26]',
    badgeClass: 'bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200',
  },
  santai: {
    icon: Coffee,
    activeClass: 'bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#2d2a26]',
    badgeClass: 'bg-[#bae6fd] dark:bg-sky-950 text-sky-900 dark:text-sky-200',
  },
  lelah: {
    icon: BatteryLow,
    activeClass: 'bg-[#fbcfe8] hover:bg-[#f9a8d4] text-[#2d2a26]',
    badgeClass: 'bg-[#fbcfe8] dark:bg-pink-950 text-pink-900 dark:text-pink-200',
  },
};

const MOOD_KEYS: MoodType[] = ['semangat', 'senang', 'santai', 'lelah'];

const CONFETTI_BURST_PARTICLES: { tx: string; ty: string; color: string; delay: string }[] = [
  { tx: '-18px', ty: '-18px', color: '#facc15', delay: '0ms' },
  { tx: '0px', ty: '-22px', color: '#ec4899', delay: '20ms' },
  { tx: '18px', ty: '-18px', color: '#38bdf8', delay: '10ms' },
  { tx: '22px', ty: '0px', color: '#22c55e', delay: '30ms' },
  { tx: '16px', ty: '16px', color: '#f97316', delay: '15ms' },
  { tx: '0px', ty: '20px', color: '#a855f7', delay: '25ms' },
  { tx: '-16px', ty: '16px', color: '#14b8a6', delay: '5ms' },
  { tx: '-22px', ty: '0px', color: '#ef4444', delay: '35ms' },
];

function formatLocalYmd(ms: number): string {
  const d = new Date(ms);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function isTaskOverdue(task: TaskItem, todayYmd: string): boolean {
  if (task.completed || !todayYmd || !task.deadline) return false;
  return task.deadline < todayYmd;
}

function isTaskForSubject(taskSubject: string, scheduleSubject: string): boolean {
  const a = taskSubject.trim().toLowerCase();
  const b = scheduleSubject.trim().toLowerCase();
  if (!a || !b) return false;
  return b.includes(a) || a.includes(b);
}

export function BerandaTab({
  currentDay,
  schedule,
  tasks,
  students,
  countdownEvents,
  xp,
  moodCheckIns,
  shoutouts,
  userEmail,
  canEdit,
  canEditPiketSchedule,
  locale,
  mounted,
  nowMs,
  onChangeDay,
  onOpenCountdown,
  onTogglePiket,
  onAddPiketMember,
  onUpdatePiketMember,
  onDeletePiketMember,
  onAddScheduleItem,
  onUpdateScheduleItem,
  onDeleteScheduleItem,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSubmitMood,
  onAddShoutout,
  onDeleteShoutout,
}: BerandaTabProps) {
  const t = TRANSLATIONS[locale].beranda;
  const cdT = TRANSLATIONS[locale].countdown;

  // Task form state
  const [subject, setSubject] = useState('');
  const [desc, setDesc] = useState('');
  const [deadline, setDeadline] = useState('');
  const [showTaskForm, setShowTaskForm] = useState(false);

  // Schedule form state (for Sekretaris / Ketua)
  const [showScheduleForm, setShowScheduleForm] = useState(false);
  const [editingTarget, setEditingTarget] = useState<{ day: DayName; index: number } | null>(null);
  const [schedDay, setSchedDay] = useState<DayName>(currentDay);
  const [schedTime, setSchedTime] = useState('');
  const [schedSubject, setSchedSubject] = useState('');
  const [schedTeacher, setSchedTeacher] = useState('');
  const [schedTag, setSchedTag] = useState('Kelas');
  const [schedColor, setSchedColor] = useState<StickyColorVariant>('yellow');

  // Piket edit state (Ketua Kelas only)
  const [isEditingPiket, setIsEditingPiket] = useState(false);
  const [newPiketName, setNewPiketName] = useState('');
  const [editingPiketIdx, setEditingPiketIdx] = useState<number | null>(null);
  const [editingPiketName, setEditingPiketName] = useState('');
  const [piketBurst, setPiketBurst] = useState<{ idx: number; tick: number } | null>(null);
  const piketBurstTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (piketBurstTimerRef.current) {
        clearTimeout(piketBurstTimerRef.current);
      }
    };
  }, []);

  const handleTogglePiketAnimated = (idx: number, wasDone: boolean) => {
    onTogglePiket(idx);
    if (!wasDone && canEdit) {
      if (piketBurstTimerRef.current) {
        clearTimeout(piketBurstTimerRef.current);
      }
      setPiketBurst((prev) => ({ idx, tick: (prev?.tick ?? 0) + 1 }));
      piketBurstTimerRef.current = setTimeout(() => {
        setPiketBurst(null);
      }, 620);
    }
  };

  // Shoutout form state
  const [showShoutoutForm, setShowShoutoutForm] = useState(false);
  const [shoutoutTo, setShoutoutTo] = useState('');
  const [shoutoutMessage, setShoutoutMessage] = useState('');
  const [shoutoutColor, setShoutoutColor] = useState<StickyColorVariant>('yellow');

  const todayYmd = mounted ? formatLocalYmd(nowMs) : '';
  const cleanUserEmail = userEmail.trim().toLowerCase();
  const todayCheckIns = todayYmd
    ? moodCheckIns.filter((entry) => entry.date === todayYmd)
    : [];
  const myTodayCheckIn = todayCheckIns.find(
    (entry) => entry.userEmail.toLowerCase() === cleanUserEmail
  );

  const overdueTaskCount = todayYmd
    ? tasks.filter((task) => isTaskOverdue(task, todayYmd)).length
    : 0;

  const secondDay = getNextDay(currentDay);
  const displayedDays: DayName[] = [currentDay, secondDay];

  const daySchedule = schedule[currentDay];
  const doneCount = daySchedule.piket.filter((p) => p.done).length;

  const allDisplayedSubjects = displayedDays.flatMap((d) =>
    schedule[d].mapel.map((m) => m.subject)
  );
  const uniqueSubjects = Array.from(new Set(allDisplayedSubjects));

  const otherDayTasks = tasks.filter(
    (task) => !allDisplayedSubjects.some((subj) => isTaskForSubject(task.subject, subj))
  );

  const handleAddTaskSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onAddTask(subject, desc, deadline)) {
      setSubject('');
      setDesc('');
      setDeadline('');
      setShowTaskForm(false);
    }
  };

  const openAddSchedule = () => {
    setEditingTarget(null);
    setSchedDay(currentDay);
    setSchedTime('');
    setSchedSubject('');
    setSchedTeacher('');
    setSchedTag('Kelas');
    setSchedColor('yellow');
    setShowScheduleForm((prev) => !prev);
    setShowTaskForm(false);
  };

  const openEditSchedule = (day: DayName, index: number, item: ScheduleItem) => {
    setEditingTarget({ day, index });
    setSchedDay(day);
    setSchedTime(item.time);
    setSchedSubject(item.subject);
    setSchedTeacher(item.teacher);
    setSchedTag(item.tag);
    setSchedColor(item.colorVariant);
    setShowScheduleForm(true);
    setShowTaskForm(false);
  };

  const handleScheduleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: ScheduleItem = {
      time: schedTime,
      subject: schedSubject,
      teacher: schedTeacher,
      tag: schedTag,
      colorVariant: schedColor,
    };

    const ok = editingTarget
      ? onUpdateScheduleItem(editingTarget.day, editingTarget.index, payload)
      : onAddScheduleItem(schedDay, payload);

    if (ok) {
      setShowScheduleForm(false);
      setEditingTarget(null);
    }
  };

  const handleAddPiketSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canEditPiketSchedule) return;
    if (onAddPiketMember(newPiketName)) {
      setNewPiketName('');
    }
  };

  const handleSavePiketRename = (e: FormEvent, idx: number) => {
    e.preventDefault();
    if (!canEditPiketSchedule) return;
    if (onUpdatePiketMember(idx, editingPiketName)) {
      setEditingPiketIdx(null);
      setEditingPiketName('');
    }
  };

  const handleAddShoutoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (
      onAddShoutout({
        to: shoutoutTo,
        message: shoutoutMessage,
        colorVariant: shoutoutColor,
      })
    ) {
      setShoutoutTo('');
      setShoutoutMessage('');
      setShowShoutoutForm(false);
    }
  };

  const currentDayLabel = getDayLabel(currentDay, locale);
  const secondDayLabel = getDayLabel(secondDay, locale);

  const upcomingCountdowns = mounted
    ? [...countdownEvents]
        .map((ev) => ({ ...ev, daysLeft: getDaysRemaining(ev.date, nowMs) }))
        .filter((ev) => ev.daysLeft >= 0)
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 3)
    : [];

  return (
    <section className="tab-content space-y-6">
      {/* Daily Mood Check-in (+10 XP) */}
      <div className="scrap-card rounded-2xl p-4 sm:p-5">
        <div className="washi-tape washi-tape-teal" />
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] shrink-0">
              <Sun className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h3 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] leading-tight">
                {myTodayCheckIn ? t.moodCheckedInTitle : t.moodTitle}
              </h3>
              <p className="font-note text-xs sm:text-sm text-stone-700 dark:text-stone-300">
                {myTodayCheckIn
                  ? t.moodCheckedInDesc(t.moodOptions[myTodayCheckIn.mood])
                  : t.moodSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!myTodayCheckIn && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border-2 border-[#2d2a26] dark:border-[#e7decb]">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>+10 XP</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span>{xp} XP</span>
            </span>
          </div>
        </div>

        {myTodayCheckIn ? (
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t-2 border-dashed border-stone-300 dark:border-stone-700">
            {(() => {
              const meta = MOOD_META[myTodayCheckIn.mood];
              const MoodIcon = meta.icon;
              return (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs sm:text-sm font-bold border-2 border-[#2d2a26] dark:border-[#e7decb] ${meta.badgeClass}`}
                >
                  <MoodIcon className="w-4 h-4 shrink-0" />
                  <span>{t.moodOptions[myTodayCheckIn.mood]}</span>
                  <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" />
                </span>
              );
            })()}
            <span className="font-note text-xs sm:text-sm font-bold text-stone-600 dark:text-stone-300">
              {t.moodTodayCount(todayCheckIns.length)}
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MOOD_KEYS.map((moodKey) => {
              const meta = MOOD_META[moodKey];
              const MoodIcon = meta.icon;
              return (
                <button
                  key={moodKey}
                  type="button"
                  disabled={!mounted || !todayYmd}
                  onClick={() => onSubmitMood(todayYmd, moodKey)}
                  className={`${meta.activeClass} min-w-0 px-3 py-2.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60`}
                >
                  <MoodIcon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{t.moodOptions[moodKey]}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Welcome Banner */}
      <div className="scrap-card rounded-2xl p-4 sm:p-6">
        <div className="washi-tape" />
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border border-[#2d2a26] dark:border-emerald-400">
            <CircleCheck className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
            <span>{t.activeBadge}</span>
          </span>
          <span className="text-xs font-note text-stone-700 dark:text-stone-300">
            {t.academicYear}
          </span>
        </div>
        <h2 className="font-handwriting text-3xl sm:text-4xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
          {t.welcomeTitle}
          <PencilLine className="inline-block w-6 h-6 sm:w-7 sm:h-7 ml-2 align-text-bottom text-amber-600 dark:text-amber-400" />
        </h2>
        <p className="font-note text-base sm:text-lg text-[#2d2a26] dark:text-stone-200 mt-1">
          {t.welcomeSubtitle}
        </p>
      </div>

      {/* Kartu Seragam & Kartu Piket Harian (Berdampingan) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Seragam Hari Ini */}
        <div className="lg:col-span-4 min-w-0 sticky-yellow rounded-2xl p-4 sm:p-5 relative flex flex-col justify-between">
          <div className="washi-tape washi-tape-pink" />
          <div>
            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b-2 border-dashed border-[#2d2a26]/25 dark:border-amber-300/30">
              <span className="text-xs font-extrabold uppercase tracking-wider">
                {t.uniformLabel} ({currentDayLabel})
              </span>
              <Shirt className="w-5 h-5 shrink-0" />
            </div>
            <p className="font-handwriting text-2xl sm:text-3xl font-bold leading-snug mt-2">
              {translateUniform(daySchedule.uniform, locale)}
            </p>
          </div>
          <p className="font-note text-xs sm:text-sm opacity-80 mt-4">
            {getDateLabelForDay(currentDay, locale)}
          </p>
        </div>

        {/* Kartu Piket Harian */}
        <div className="lg:col-span-8 min-w-0 sticky-pink rounded-2xl p-4 sm:p-5 relative">
          <div className="washi-tape" />
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b-2 border-dashed border-[#2d2a26]/30 dark:border-pink-300/30">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <h3 className="font-handwriting text-2xl font-bold flex items-center gap-2">
                <BrushCleaning className="w-5 h-5 shrink-0" />
                <span>
                  {t.piketTitle} ({currentDayLabel})
                </span>
              </h3>
              {!canEditPiketSchedule && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white/80 dark:bg-[#1e1c19]/80 text-stone-700 dark:text-stone-300 border border-[#2d2a26]/40 dark:border-pink-300/40">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span>{t.piketEditOnlyKetua}</span>
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {canEditPiketSchedule && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingPiket((prev) => !prev);
                    setEditingPiketIdx(null);
                    setEditingPiketName('');
                  }}
                  className={`text-xs font-bold px-2.5 py-1 rounded-lg border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] inline-flex items-center gap-1 cursor-pointer transition ${
                    isEditingPiket
                      ? 'bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26]'
                      : 'bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26]'
                  }`}
                >
                  {isEditingPiket ? (
                    <Check className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Pencil className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>{isEditingPiket ? t.piketDoneEditBtn : t.piketEditBtn}</span>
                </button>
              )}
              <span className="font-note text-xs font-bold px-2.5 py-1 rounded-full bg-white dark:bg-[#1e1c19] border-2 border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6] whitespace-nowrap">
                {doneCount}/{daySchedule.piket.length} {t.piketDoneSuffix}
              </span>
            </div>
          </div>

          <p className="font-note text-xs sm:text-sm mb-3 opacity-90">
            {canEdit ? t.piketHintEdit : t.piketHintReadOnly}
          </p>

          {/* Form Tambah Petugas Piket (Khusus Ketua Kelas) */}
          {canEditPiketSchedule && isEditingPiket && (
            <form
              onSubmit={handleAddPiketSubmit}
              className="mb-3 bg-white/80 dark:bg-[#1e1c19]/85 p-2.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb] flex flex-col sm:flex-row gap-2"
            >
              <input
                type="text"
                value={newPiketName}
                onChange={(e) => setNewPiketName(e.target.value)}
                placeholder={t.piketAddPlaceholder}
                required
                className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-bold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{t.addBtn}</span>
              </button>
            </form>
          )}

          {daySchedule.piket.length === 0 ? (
            <div className="p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26]/30 dark:border-pink-300/30 text-center font-note text-sm opacity-85">
              {t.piketEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {daySchedule.piket.map((member, idx) => {
                const isRenaming =
                  canEditPiketSchedule && isEditingPiket && editingPiketIdx === idx;

                if (isRenaming) {
                  return (
                    <form
                      key={`${member.name}-${idx}`}
                      onSubmit={(e) => handleSavePiketRename(e, idx)}
                      className="w-full min-w-0 p-2 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] bg-white dark:bg-[#24211d] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center gap-1.5"
                    >
                      <input
                        type="text"
                        value={editingPiketName}
                        onChange={(e) => setEditingPiketName(e.target.value)}
                        required
                        autoFocus
                        className="flex-1 min-w-0 px-2 py-1 rounded-lg bg-[#f4efe6] dark:bg-[#171512] border border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6]"
                      />
                      <button
                        type="submit"
                        aria-label={t.saveBtn}
                        className="p-1.5 rounded-lg bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] border border-[#2d2a26] cursor-pointer shrink-0"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={t.cancelBtn}
                        onClick={() => {
                          setEditingPiketIdx(null);
                          setEditingPiketName('');
                        }}
                        className="p-1.5 rounded-lg bg-stone-100 dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </form>
                  );
                }

                return (
                  <div
                    key={`${member.name}-${idx}`}
                    className={`w-full min-w-0 px-2.5 py-2 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] ${
                      member.done
                        ? 'bg-[#bbf7d0] dark:bg-emerald-950 text-[#2d2a26] dark:text-emerald-100'
                        : 'bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6]'
                    } shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center justify-between gap-2 transition`}
                  >
                    <button
                      type="button"
                      disabled={!canEdit}
                      onClick={() => handleTogglePiketAnimated(idx, member.done)}
                      className={`flex items-center gap-2 min-w-0 flex-1 text-left ${
                        canEdit ? 'cursor-pointer' : 'cursor-default opacity-90'
                      }`}
                    >
                      <div
                        className={`relative w-4.5 h-4.5 rounded-md border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0 transition-colors ${
                          member.done
                            ? 'bg-[#2d2a26] dark:bg-emerald-400 text-white dark:text-[#141311]'
                            : 'bg-white dark:bg-[#1e1c19]'
                        }`}
                      >
                        {member.done && (
                          <Check
                            key={
                              piketBurst?.idx === idx
                                ? `check-pop-${piketBurst.tick}`
                                : `check-${idx}`
                            }
                            className="w-3 h-3 stroke-[3] animate-check-pop"
                          />
                        )}
                        {piketBurst?.idx === idx && (
                          <span
                            key={`burst-${piketBurst.tick}`}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 overflow-visible"
                          >
                            {CONFETTI_BURST_PARTICLES.map((p, pIdx) => (
                              <span
                                key={pIdx}
                                className="confetti-particle"
                                style={
                                  {
                                    backgroundColor: p.color,
                                    animationDelay: p.delay,
                                    '--tx': p.tx,
                                    '--ty': p.ty,
                                  } as CSSProperties
                                }
                              />
                            ))}
                          </span>
                        )}
                      </div>
                      <span
                        className={`font-note text-sm sm:text-base font-bold truncate ${
                          member.done ? 'line-through opacity-70' : ''
                        }`}
                      >
                        {member.name}
                      </span>
                    </button>

                    {canEditPiketSchedule && isEditingPiket ? (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPiketIdx(idx);
                            setEditingPiketName(member.name);
                          }}
                          aria-label={`${t.editAria} ${member.name}`}
                          className="p-1 rounded-lg bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] border border-[#2d2a26] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePiketMember(idx)}
                          aria-label={`${t.deleteAria} ${member.name}`}
                          className="p-1 rounded-lg bg-white dark:bg-[#1e1c19] text-rose-700 dark:text-rose-300 border border-[#2d2a26] dark:border-[#e7decb] hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 shrink-0 whitespace-nowrap text-[11px] font-bold px-2 py-0.5 rounded-md border border-[#2d2a26] dark:border-[#e7decb] ${
                          member.done
                            ? 'bg-white dark:bg-emerald-900 text-emerald-800 dark:text-emerald-100'
                            : 'bg-amber-100 dark:bg-amber-950 text-[#2d2a26] dark:text-amber-100'
                        }`}
                      >
                        {member.done ? (
                          <>
                            <span>{t.doneLabel}</span>
                            <Sparkles className="w-3 h-3 shrink-0" />
                          </>
                        ) : (
                          t.notDoneLabel
                        )}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Pengingat Visual Cepat: Countdown Ujian, Libur & Peringatan */}
      {upcomingCountdowns.length > 0 && (
        <div className="scrap-card rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
              <Timer className="w-5 h-5 shrink-0 text-amber-600 dark:text-amber-400" />
              <span>{cdT.quickStripTitle}</span>
            </h3>
            <button
              type="button"
              onClick={onOpenCountdown}
              className="text-xs font-bold px-3 py-1 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] cursor-pointer transition hover:-translate-y-0.5"
            >
              {cdT.openAllBtn}
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {upcomingCountdowns.map((ev) => {
              const style = COUNTDOWN_CATEGORY_STYLE[ev.category];
              const Icon = style.icon;
              return (
                <button
                  key={ev.id}
                  type="button"
                  onClick={onOpenCountdown}
                  className={`${style.cardClass} min-w-0 text-left rounded-xl p-3 cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-1.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-wide">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{cdT.categories[ev.category]}</span>
                    </span>
                    <span className="whitespace-nowrap px-2 py-0.5 rounded-md bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold">
                      {ev.daysLeft === 0 ? cdT.todayBadge : cdT.daysLeftBadge(ev.daysLeft)}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm truncate">{ev.title}</p>
                    <p className="font-note text-xs opacity-85">
                      {formatEventDate(ev.date, locale)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Jadwal Pelajaran: 2 Hari Sekaligus + Tanggal + Back/Next */}
      <div className="scrap-card rounded-2xl p-4 sm:p-6">
        <div className="washi-tape washi-tape-teal" />
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
              <BookOpen className="w-6 h-6 shrink-0" />
              <span>
                {t.scheduleTitle} ({currentDayLabel} &amp; {secondDayLabel})
              </span>
            </h3>
            {overdueTaskCount > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-rose-600 text-white border border-[#2d2a26] dark:border-rose-300 whitespace-nowrap">
                <AlertCircle className="w-3 h-3 shrink-0" />
                <span>{t.overdueCountBadge(overdueTaskCount)}</span>
              </span>
            )}
            {!canEdit && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-[#2a2723] text-stone-600 dark:text-stone-300 border border-stone-400">
                <Lock className="w-3 h-3" />
                {t.readOnlyBadge}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setShowTaskForm((prev) => !prev);
                    setShowScheduleForm(false);
                  }}
                  className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] border border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.addTaskBtn}
                </button>
                <button
                  type="button"
                  onClick={openAddSchedule}
                  className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#fbcfe8] hover:bg-[#f9a8d4] text-[#2d2a26] border border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t.addSubjectBtn}
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => onChangeDay(getPrevDay(currentDay))}
              aria-label={t.prevDayAria}
              className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#fffdf9] dark:bg-[#2a2723] hover:bg-stone-100 dark:hover:bg-[#38332c] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center gap-1 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>{t.backBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDay(getNextDay(currentDay))}
              aria-label={t.nextDayAria}
              className="text-xs font-bold px-2.5 py-1.5 rounded-lg bg-[#bae6fd] dark:bg-sky-900 hover:bg-[#7dd3fc] dark:hover:bg-sky-800 text-[#2d2a26] dark:text-sky-100 border border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex items-center gap-1 cursor-pointer"
            >
              <span>{t.nextBtn}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Form Tambah Tugas */}
        {canEdit && showTaskForm && (
          <form
            onSubmit={handleAddTaskSubmit}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5 bg-[#f4efe6] dark:bg-[#171512] p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb]"
          >
            <input
              type="text"
              list="day-mapel-options"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t.subjectPlaceholder}
              required
              className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <datalist id="day-mapel-options">
              {uniqueSubjects.map((subj) => (
                <option key={subj} value={subj} />
              ))}
            </datalist>
            <input
              type="text"
              value={desc}
              onChange={(e) => setDesc(e.target.value)}
              placeholder={t.taskDescPlaceholder}
              required
              className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6]"
            />
            <button
              type="submit"
              className="sm:col-span-2 bg-[#bbf7d0] hover:bg-[#86efac] font-bold py-2 px-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] cursor-pointer"
            >
              {t.saveBtn}
            </button>
          </form>
        )}

        {/* Form Atur Jadwal Pelajaran */}
        {canEdit && showScheduleForm && (
          <form
            onSubmit={handleScheduleSubmit}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5 bg-[#f4efe6] dark:bg-[#171512] p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb]"
          >
            <select
              value={editingTarget ? editingTarget.day : schedDay}
              disabled={Boolean(editingTarget)}
              onChange={(e) => setSchedDay(e.target.value as DayName)}
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6]"
            >
              {displayedDays.map((d) => (
                <option key={d} value={d}>
                  {getDayLabel(d, locale)}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={schedTime}
              onChange={(e) => setSchedTime(e.target.value)}
              placeholder={t.timePlaceholder}
              required
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <input
              type="text"
              value={schedSubject}
              onChange={(e) => setSchedSubject(e.target.value)}
              placeholder={t.subjectNamePlaceholder}
              required
              className="sm:col-span-3 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <input
              type="text"
              value={schedTeacher}
              onChange={(e) => setSchedTeacher(e.target.value)}
              placeholder={t.teacherPlaceholder}
              required
              className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <select
              value={schedColor}
              onChange={(e) => setSchedColor(e.target.value as StickyColorVariant)}
              className="sm:col-span-1 px-2 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs text-[#2d2a26] dark:text-[#f5f0e6]"
            >
              <option value="yellow">{t.colors.yellow}</option>
              <option value="blue">{t.colors.blue}</option>
              <option value="pink">{t.colors.pink}</option>
              <option value="green">{t.colors.green}</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 bg-[#bbf7d0] hover:bg-[#86efac] font-bold py-2 px-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] cursor-pointer"
            >
              {editingTarget ? t.updateBtn : t.addBtn}
            </button>
          </form>
        )}

        {/* Two-column schedule grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {displayedDays.map((day) => {
            const info = schedule[day];
            const dateLabel = getDateLabelForDay(day, locale);

            return (
              <div
                key={day}
                className="min-w-0 bg-[#f4efe6]/70 dark:bg-[#171512] rounded-2xl p-3.5 sm:p-4 border-2 border-[#2d2a26] dark:border-[#e7decb] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
                  <h4 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] underline decoration-wavy decoration-amber-600 dark:decoration-amber-400">
                    {getDayLabel(day, locale)}
                  </h4>
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 font-note text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg bg-white dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6]">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>{dateLabel}</span>
                  </span>
                </div>

                <div className="space-y-2.5">
                  {info.mapel.map((item, idx) => {
                    const subjectTasks = tasks.filter((tItem) =>
                      isTaskForSubject(tItem.subject, item.subject)
                    );
                    const cleanTag = stripLeadingEmoji(item.tag) || 'Kelas';

                    return (
                      <div
                        key={`${day}-${item.time}-${idx}`}
                        className={`min-w-0 overflow-hidden p-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] ${CARD_BG_MAP[item.colorVariant]} shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] flex flex-col gap-2`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 px-2 py-0.5 rounded-md bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6] font-bold text-[11px]">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{item.time}</span>
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                            <span className="inline-flex items-center gap-1 whitespace-nowrap max-w-full text-[11px] font-bold px-2 py-0.5 rounded-full bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb]">
                              <SubjectTagIcon
                                subject={item.subject}
                                tag={item.tag}
                                className="w-3 h-3 shrink-0"
                              />
                              <span className="truncate">{translateTag(cleanTag, locale)}</span>
                            </span>
                            {canEdit && (
                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => openEditSchedule(day, idx, item)}
                                  aria-label={`${t.editAria} ${item.subject}`}
                                  className="p-1 rounded-md bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6] hover:opacity-80 cursor-pointer"
                                >
                                  <Pencil className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteScheduleItem(day, idx)}
                                  aria-label={`${t.deleteAria} ${item.subject}`}
                                  className="p-1 rounded-md bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-rose-700 dark:text-rose-300 hover:opacity-80 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="min-w-0">
                          <h5 className="font-bold text-sm break-words">{item.subject}</h5>
                          <p className="font-note text-xs sm:text-sm font-semibold opacity-90 break-words">
                            {item.teacher}
                          </p>

                          {subjectTasks.length > 0 && (
                            <div className="mt-1.5 space-y-1">
                              {subjectTasks.map((task) => {
                                const overdue = isTaskOverdue(task, todayYmd);
                                return (
                                  <div
                                    key={task.id}
                                    className={`flex items-start gap-1.5 text-xs leading-snug min-w-0 ${
                                      overdue
                                        ? 'bg-rose-100/95 dark:bg-rose-950/80 border border-rose-500/80 text-rose-900 dark:text-rose-100 rounded-lg px-2 py-1'
                                        : ''
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      disabled={!canEdit}
                                      onClick={() => onToggleTask(task.id)}
                                      aria-label={t.markTaskDoneAria}
                                      className={`mt-0.5 w-3.5 h-3.5 rounded border border-[#2d2a26] dark:border-current flex items-center justify-center shrink-0 ${
                                        canEdit ? 'cursor-pointer' : 'cursor-default opacity-75'
                                      } ${
                                        task.completed
                                          ? 'bg-[#2d2a26] text-white dark:bg-white dark:text-[#2d2a26]'
                                          : 'bg-white/80 dark:bg-black/20'
                                      }`}
                                    >
                                      {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                                    </button>
                                    {overdue ? (
                                      <AlertCircle className="mt-0.5 w-3.5 h-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                                    ) : (
                                      <NotebookPen className="mt-0.5 w-3 h-3 shrink-0 opacity-80" />
                                    )}
                                    <span
                                      className={`font-medium min-w-0 flex-1 break-words ${
                                        task.completed ? 'line-through opacity-60' : ''
                                      }`}
                                    >
                                      {task.desc}{' '}
                                      <span
                                        className={`whitespace-nowrap ${
                                          overdue
                                            ? 'font-bold text-rose-700 dark:text-rose-300'
                                            : 'opacity-75'
                                        }`}
                                      >
                                        ({task.deadline})
                                      </span>
                                      {overdue && (
                                        <span className="ml-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wide align-middle">
                                          {t.overdueBadge}
                                        </span>
                                      )}
                                    </span>
                                    {canEdit && (
                                      <button
                                        type="button"
                                        onClick={() => onDeleteTask(task.id)}
                                        aria-label={t.deleteTaskAria}
                                        className="mt-0.5 opacity-65 hover:opacity-100 text-rose-700 dark:text-rose-300 cursor-pointer shrink-0"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Tugas untuk mapel di hari lain */}
        {otherDayTasks.length > 0 && (
          <div className="mt-4 pt-3 border-t-2 border-dashed border-stone-300 dark:border-stone-700">
            <p className="text-xs font-bold text-stone-600 dark:text-stone-400 mb-1.5 flex items-center gap-1.5">
              <Pin className="w-3.5 h-3.5 shrink-0" />
              <span>{t.otherDayTasksTitle}</span>
            </p>
            <div className="space-y-1.5">
              {otherDayTasks.map((task) => {
                const overdue = isTaskOverdue(task, todayYmd);
                return (
                  <div
                    key={task.id}
                    className={`flex items-center justify-between gap-2 text-xs ${
                      overdue
                        ? 'bg-rose-100/90 dark:bg-rose-950/70 border border-rose-500/80 text-rose-900 dark:text-rose-100 rounded-lg px-2.5 py-1.5'
                        : 'text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      <button
                        type="button"
                        disabled={!canEdit}
                        onClick={() => onToggleTask(task.id)}
                        aria-label={t.markTaskDoneAria}
                        className={`w-3.5 h-3.5 rounded border border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0 ${
                          canEdit ? 'cursor-pointer' : 'cursor-default opacity-75'
                        } ${
                          task.completed
                            ? 'bg-[#2d2a26] text-white dark:bg-[#fde047] dark:text-[#2d2a26]'
                            : 'bg-white dark:bg-[#24211d]'
                        }`}
                      >
                        {task.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </button>
                      {overdue && (
                        <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                      <span className={task.completed ? 'line-through opacity-60' : ''}>
                        <strong>{task.subject}:</strong> {task.desc}{' '}
                        <span
                          className={
                            overdue ? 'font-bold text-rose-700 dark:text-rose-300' : 'opacity-75'
                          }
                        >
                          ({task.deadline})
                        </span>
                      </span>
                      {overdue && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-extrabold uppercase tracking-wide">
                          {t.overdueBadge}
                        </span>
                      )}
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={t.deleteTaskAria}
                        className="text-rose-600 dark:text-rose-400 hover:opacity-80 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Kotak Shoutout / Mading Tempel (+5 XP) */}
      <div className="scrap-card rounded-2xl p-4 sm:p-6">
        <div className="washi-tape washi-tape-pink" />
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
                <MessageSquareHeart className="w-6 h-6 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{t.shoutoutTitle}</span>
              </h3>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border border-[#2d2a26] dark:border-emerald-400">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>+5 XP</span>
              </span>
            </div>
            <p className="font-note text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-0.5">
              {t.shoutoutSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowShoutoutForm((prev) => !prev)}
            className={`text-xs font-bold px-3 py-1.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] inline-flex items-center gap-1.5 cursor-pointer transition hover:-translate-y-0.5 ${
              showShoutoutForm
                ? 'bg-stone-100 dark:bg-[#2a2723] text-[#2d2a26] dark:text-[#f5f0e6]'
                : 'bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26]'
            }`}
          >
            {showShoutoutForm ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>{t.shoutoutCloseFormBtn}</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{t.shoutoutToggleFormBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Form Tulis Shoutout (Semua akun bisa mengirim!) */}
        {showShoutoutForm && (
          <form
            onSubmit={handleAddShoutoutSubmit}
            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 mb-5 bg-[#f4efe6] dark:bg-[#171512] p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb]"
          >
            <input
              type="text"
              list="shoutout-student-options"
              value={shoutoutTo}
              onChange={(e) => setShoutoutTo(e.target.value)}
              placeholder={t.shoutoutToPlaceholder}
              required
              maxLength={40}
              className="sm:col-span-4 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <datalist id="shoutout-student-options">
              {students.map((st) => (
                <option key={st.id} value={st.name} />
              ))}
            </datalist>
            <input
              type="text"
              value={shoutoutMessage}
              onChange={(e) => setShoutoutMessage(e.target.value)}
              placeholder={t.shoutoutMessagePlaceholder}
              required
              maxLength={180}
              className="sm:col-span-5 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
            />
            <select
              value={shoutoutColor}
              onChange={(e) => setShoutoutColor(e.target.value as StickyColorVariant)}
              className="sm:col-span-1 px-2 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs text-[#2d2a26] dark:text-[#f5f0e6]"
            >
              <option value="yellow">{t.colors.yellow}</option>
              <option value="blue">{t.colors.blue}</option>
              <option value="pink">{t.colors.pink}</option>
              <option value="green">{t.colors.green}</option>
            </select>
            <button
              type="submit"
              className="sm:col-span-2 bg-[#bbf7d0] hover:bg-[#86efac] font-bold py-2 px-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] text-xs text-[#2d2a26] inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Send className="w-3.5 h-3.5 shrink-0" />
              <span>{t.shoutoutSendBtn}</span>
            </button>
          </form>
        )}

        {shoutouts.length === 0 ? (
          <div className="p-5 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-sm text-stone-600 dark:text-stone-400">
            {t.shoutoutEmpty}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {shoutouts.map((note, idx) => {
              const canDeleteNote =
                canEdit ||
                (cleanUserEmail.length > 0 &&
                  note.fromEmail.toLowerCase() === cleanUserEmail);
              const tiltClass = idx % 2 === 0 ? 'sm:-rotate-1' : 'sm:rotate-1';

              return (
                <div
                  key={note.id}
                  className={`${STICKY_CLASS_MAP[note.colorVariant]} ${tiltClass} hover:rotate-0 transition-transform duration-200 min-w-0 rounded-2xl p-4 flex flex-col justify-between gap-3 relative`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-0.5 rounded-lg bg-white/80 dark:bg-[#1e1c19]/80 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] max-w-full">
                      <Pin className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {t.shoutoutToPrefix} {note.to}
                      </span>
                    </span>
                    {canDeleteNote && (
                      <button
                        type="button"
                        onClick={() => onDeleteShoutout(note.id)}
                        aria-label={t.shoutoutDeleteAria}
                        className="p-1 rounded-md bg-white/80 dark:bg-[#1e1c19]/80 text-rose-700 dark:text-rose-300 border border-[#2d2a26] dark:border-[#e7decb] hover:opacity-80 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  <p className="font-note text-sm sm:text-base font-bold leading-snug break-words">
                    &ldquo;{note.message}&rdquo;
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#2d2a26]/25 dark:border-white/20 text-[11px] font-bold opacity-85">
                    <span className="truncate">
                      {t.shoutoutFromPrefix}: {note.from}
                    </span>
                    <span className="whitespace-nowrap shrink-0">{note.createdAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
