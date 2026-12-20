'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUp,
  Award,
  BookOpenCheck,
  Brain,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Flame,
  Heart,
  Medal,
  RotateCcw,
  Share2,
  Shield,
  Sparkles,
  Swords,
  Terminal,
  Timer,
  Trophy,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  DuelChallenge,
  LeagueTier,
  Locale,
  QuizPack,
  QuizProgressState,
  StickyColorVariant,
  StudentItem,
  StudentProgressProfile,
} from '@/domain/entities/classHub';
import { buildLeagueRanking } from '@/domain/services/leagueRanking';
import { TRANSLATIONS } from '@/domain/services/i18n';
import {
  COMBO_BONUS_XP,
  COMBO_TRIGGER_COUNT,
  CORRECT_ANSWER_XP,
  getEffectiveHearts,
  MAX_HEARTS,
  PROMOTION_TOP_N,
  QUIZ_TIMER_SECONDS,
  SPEED_BONUS_MIN_REMAINING_SEC,
  SPEED_BONUS_XP,
  STREAK_FREEZE_COST,
} from '@/application/usecases/quizUseCases';
import {
  getDailyQuizPack,
  TIER_QUESTION_COUNT,
} from '@/infrastructure/data/quizQuestionBank';
import {
  INITIAL_QUIZ_PACKS,
  INITIAL_STUDY_CARDS,
} from '@/infrastructure/data/seedData';

interface LatihanTabProps {
  xp: number;
  quizProgress: QuizProgressState;
  students: StudentItem[];
  studentProfiles: Record<string, StudentProgressProfile>;
  playerId: string;
  playerName: string;
  locale: Locale;
  mounted: boolean;
  nowMs: number;
  incomingDuel: DuelChallenge | null;
  onDismissDuel: () => void;
  onLoseHeart: (todayYmd: string, nowMs: number) => void;
  onCompleteStudyCard: (cardId: string, todayYmd: string, nowMs: number) => void;
  onCompleteQuizPack: (
    sessionXp: number,
    todayYmd: string
  ) => { dailyGoalAchieved: boolean; totalXpAwarded: number };
  onBuyStreakFreeze: () => boolean;
  onPromoteLeague: (currentRank: number) => boolean;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

type SubTab = 'quiz' | 'study' | 'league';

const STICKY_CLASS_MAP: Record<StickyColorVariant, string> = {
  yellow: 'sticky-yellow',
  blue: 'sticky-blue',
  pink: 'sticky-pink',
  green: 'sticky-green',
};

function formatLocalYmd(ms: number): string {
  const d = new Date(ms);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatCountdownMinSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

interface QuizSessionResult {
  pack: QuizPack;
  correctCount: number;
  totalQuestions: number;
  elapsedSec: number;
  sessionXp: number;
  totalXpAwarded: number;
  dailyGoalAchieved: boolean;
  maxCombo: number;
  duel: DuelChallenge | null;
}

export function LatihanTab({
  xp,
  quizProgress,
  students,
  studentProfiles,
  playerId,
  playerName,
  locale,
  mounted,
  nowMs,
  incomingDuel,
  onDismissDuel,
  onLoseHeart,
  onCompleteStudyCard,
  onCompleteQuizPack,
  onBuyStreakFreeze,
  onPromoteLeague,
  onNotify,
}: LatihanTabProps) {
  const t = TRANSLATIONS[locale].latihan;
  const toastT = TRANSLATIONS[locale].toast;

  const [subTab, setSubTab] = useState<SubTab>('quiz');
  const [speedMode, setSpeedMode] = useState(true);

  // Active quiz session state
  const [activePack, setActivePack] = useState<QuizPack | null>(null);
  const [activeDuel, setActiveDuel] = useState<DuelChallenge | null>(null);
  const [qIndex, setQIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [lastAnswerMeta, setLastAnswerMeta] = useState<{
    correct: boolean;
    xpGained: number;
    gotComboBonus: boolean;
    gotSpeedBonus: boolean;
    onFireMultiplier: boolean;
  } | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_TIMER_SECONDS);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [result, setResult] = useState<QuizSessionResult | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const timeLeftRef = useRef(QUIZ_TIMER_SECONDS);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  const todayYmd = mounted ? formatLocalYmd(nowMs) : '';
  const { hearts, nextRechargeInSec } = getEffectiveHearts(quizProgress, todayYmd, nowMs);
  const isDailyGoalDone = Boolean(todayYmd && quizProgress.dailyGoalCompletedDate === todayYmd);
  const isAnswered = selectedOption !== null || timedOut;
  const isOnFire = combo >= COMBO_TRIGGER_COUNT;

  const currentTierQuestionCount = TIER_QUESTION_COUNT[quizProgress.leagueTier];

  const dailyQuizPacks = INITIAL_QUIZ_PACKS.map((pack) =>
    getDailyQuizPack(pack, todayYmd, quizProgress.leagueTier)
  );

  // Quiz per-question timer & total elapsed seconds tracker (no nested setState)
  useEffect(() => {
    if (!activePack || isAnswered) return;

    const interval = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
      if (speedMode) {
        const nextVal = timeLeftRef.current - 1;
        if (nextVal <= 0) {
          timeLeftRef.current = 0;
          setTimeLeft(0);
          setTimedOut(true);
          setCombo(0);
          setLastAnswerMeta({
            correct: false,
            xpGained: 0,
            gotComboBonus: false,
            gotSpeedBonus: false,
            onFireMultiplier: false,
          });
          onLoseHeart(todayYmd, nowMs);
        } else {
          timeLeftRef.current = nextVal;
          setTimeLeft(nextVal);
        }
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [activePack, isAnswered, speedMode, todayYmd, nowMs, onLoseHeart]);

  // Smoothly scroll feedback & Next button into view when an answer is submitted
  useEffect(() => {
    if (isAnswered && feedbackRef.current) {
      feedbackRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isAnswered]);

  // Weekly League table: every student in the class starts at 0 XP (no fake XP),
  // and XP only increases from real activity saved per student account.
  const leagueRanking = useMemo(
    () =>
      buildLeagueRanking(
        students,
        studentProfiles,
        playerId
          ? {
              id: playerId,
              name: playerName || t.youTag,
              xp,
              streak: quizProgress.streak,
            }
          : null
      ),
    [students, studentProfiles, playerId, playerName, xp, quizProgress.streak, t.youTag]
  );

  const userRank = leagueRanking.findIndex((m) => m.isUser) + 1;

  const startPack = (pack: QuizPack, duel: DuelChallenge | null = null) => {
    if (hearts <= 0) {
      setSubTab('study');
      onNotify(t.heartEmptyDesc, 'error');
      return;
    }
    setActivePack(pack);
    setActiveDuel(duel);
    setResult(null);
    setShareUrl(null);
    setQIndex(0);
    setSelectedOption(null);
    setTimedOut(false);
    setCombo(0);
    setMaxCombo(0);
    setCorrectCount(0);
    setSessionXp(0);
    setLastAnswerMeta(null);
    timeLeftRef.current = QUIZ_TIMER_SECONDS;
    setTimeLeft(QUIZ_TIMER_SECONDS);
    setElapsedSec(0);
  };

  const handleSelectOption = (optionIdx: number) => {
    if (!activePack || isAnswered) return;
    const currentQ = activePack.questions[qIndex];
    const isCorrect = optionIdx === currentQ.correctIndex;
    setSelectedOption(optionIdx);

    if (isCorrect) {
      const nextCombo = combo + 1;
      const onFireNow = nextCombo >= COMBO_TRIGGER_COUNT;
      const baseXp = onFireNow ? CORRECT_ANSWER_XP * 2 : CORRECT_ANSWER_XP;
      const gotComboBonus = nextCombo === COMBO_TRIGGER_COUNT;
      const gotSpeedBonus = speedMode && timeLeft >= SPEED_BONUS_MIN_REMAINING_SEC;
      const totalGain =
        baseXp + (gotComboBonus ? COMBO_BONUS_XP : 0) + (gotSpeedBonus ? SPEED_BONUS_XP : 0);

      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));
      setCorrectCount((prev) => prev + 1);
      setSessionXp((prev) => prev + totalGain);
      setLastAnswerMeta({
        correct: true,
        xpGained: totalGain,
        gotComboBonus,
        gotSpeedBonus,
        onFireMultiplier: onFireNow,
      });
    } else {
      setCombo(0);
      setLastAnswerMeta({
        correct: false,
        xpGained: 0,
        gotComboBonus: false,
        gotSpeedBonus: false,
        onFireMultiplier: false,
      });
      onLoseHeart(todayYmd, nowMs);
    }
  };

  const handleNextOrFinish = () => {
    if (!activePack) return;
    const isLast = qIndex >= activePack.questions.length - 1;
    if (!isLast) {
      if (hearts <= 0) {
        // Out of hearts mid-quiz: end gracefully and direct to study cards
        const summary = onCompleteQuizPack(sessionXp, todayYmd);
        setResult({
          pack: activePack,
          correctCount,
          totalQuestions: activePack.questions.length,
          elapsedSec,
          sessionXp,
          totalXpAwarded: summary.totalXpAwarded,
          dailyGoalAchieved: summary.dailyGoalAchieved,
          maxCombo,
          duel: activeDuel,
        });
        setActivePack(null);
        return;
      }
      setQIndex((prev) => prev + 1);
      setSelectedOption(null);
      setTimedOut(false);
      setLastAnswerMeta(null);
      timeLeftRef.current = QUIZ_TIMER_SECONDS;
      setTimeLeft(QUIZ_TIMER_SECONDS);
      return;
    }

    const summary = onCompleteQuizPack(sessionXp, todayYmd);
    setResult({
      pack: activePack,
      correctCount,
      totalQuestions: activePack.questions.length,
      elapsedSec,
      sessionXp,
      totalXpAwarded: summary.totalXpAwarded,
      dailyGoalAchieved: summary.dailyGoalAchieved,
      maxCombo,
      duel: activeDuel,
    });
    setActivePack(null);
  };

  const handleShareDuelLink = async (res: QuizSessionResult) => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams({
      duelPack: res.pack.id,
      duelFrom: playerName || t.youTag,
      duelScore: String(res.correctCount),
      duelTotal: String(res.totalQuestions),
      duelTime: String(res.elapsedSec),
    });
    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    setShareUrl(url);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        onNotify(toastT.duelLinkCopied, 'success');
      } else {
        onNotify(toastT.duelLinkReady, 'success');
      }
    } catch {
      onNotify(toastT.duelLinkReady, 'success');
    }
  };

  const duelPackObj = incomingDuel
    ? dailyQuizPacks.find((p) => p.id === incomingDuel.packId) ?? dailyQuizPacks[0]
    : null;

  return (
    <section className="tab-content space-y-6">
      {/* Header Banner (SMA Muh 1 Sleman Navy & Gold + Sunburst Watermark) */}
      <div className="relative overflow-hidden rounded-2xl p-4 sm:p-6 bg-[#EFF6FF] dark:bg-gradient-to-br dark:from-[#142688] dark:to-[#0F172A] border-2 border-[#142688] dark:border-[1.5px] dark:border-[#2E5BFF] shadow-[5px_5px_0px_#142688] dark:shadow-[5px_5px_0px_#040814]">
        <div className="washi-tape" />

        {/* Subtle Muhammadiyah Sunburst SVG Watermark (top-right, opacity 0.1) */}
        <svg
          aria-hidden="true"
          viewBox="0 0 200 200"
          className="pointer-events-none select-none absolute -top-10 -right-10 w-44 h-44 sm:w-52 sm:h-52 opacity-10 text-[#142688] dark:text-[#93C5FD]"
          fill="currentColor"
        >
          <circle cx="100" cy="100" r="30" />
          {Array.from({ length: 12 }).map((_, idx) => (
            <polygon
              key={idx}
              points="100,8 108,58 92,58"
              transform={`rotate(${idx * 30} 100 100)`}
            />
          ))}
        </svg>

        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-white dark:bg-[#0A1128]/70 text-[#142688] dark:text-[#93C5FD] border border-[#142688] dark:border-[#2E5BFF]">
                <Brain className="w-3.5 h-3.5 shrink-0" />
                <span>{t.badge}</span>
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[11px] font-bold bg-[#142688]/10 dark:bg-[#0A1128]/60 text-[#142688] dark:text-[#60A5FA] border border-[#142688]/30 dark:border-[#2E5BFF]/50">
                <Terminal className="w-3 h-3 shrink-0" />
                <span>{'// quiz.exec()'}</span>
              </span>
            </div>
            <h2 className="font-handwriting text-3xl sm:text-4xl font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              {t.title}
            </h2>
            <p className="font-note text-sm sm:text-base text-slate-700 dark:text-blue-100/90 mt-1">
              {t.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FACC15] text-[#0A1128] border-2 border-[#142688] dark:border-[#FACC15] shadow-[2px_2px_0px_#142688] dark:shadow-[2px_2px_0px_#040814] font-extrabold text-sm">
              <Zap className="w-4 h-4 shrink-0" />
              <span>{xp} XP</span>
            </span>
          </div>
        </div>
      </div>

      {/* Status Cards: Hearts, Streak + Freeze, XP Scheme */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Hearts Card */}
        <div className="sticky-pink rounded-2xl p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Heart className="w-4 h-4 fill-rose-600 text-rose-700 dark:text-rose-300 shrink-0" />
              <span>{t.heartsLabel}</span>
            </span>
            <span className="text-xs font-extrabold px-2 py-0.5 rounded-md bg-white/85 dark:bg-[#1e1c19]/85 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb]">
              {hearts}/{MAX_HEARTS}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            {Array.from({ length: MAX_HEARTS }).map((_, idx) => (
              <Heart
                key={idx}
                className={`w-6 h-6 transition-transform ${
                  idx < hearts
                    ? 'fill-rose-500 text-rose-700 dark:text-rose-300 scale-100'
                    : 'text-stone-500/40 dark:text-stone-400/30 scale-90'
                }`}
              />
            ))}
          </div>
          <p className="font-note text-xs font-bold opacity-90 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>
              {nextRechargeInSec !== null
                ? t.heartRecharge(formatCountdownMinSec(nextRechargeInSec))
                : t.heartFull}
            </span>
          </p>
        </div>

        {/* Streak & Streak Freeze Card */}
        <div className="sticky-yellow rounded-2xl p-4 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
              <span>{t.streakLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold px-2 py-0.5 rounded-md bg-white/85 dark:bg-[#1e1c19]/85 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb]">
              <Shield className="w-3 h-3 text-sky-600 dark:text-sky-400 shrink-0" />
              <span>{t.freezeCount(quizProgress.streakFreezes)}</span>
            </span>
          </div>

          <div className="flex items-baseline justify-between gap-2">
            <p className="font-handwriting text-3xl font-bold leading-none">
              {t.streakDays(quizProgress.streak)}
            </p>
            <button
              type="button"
              onClick={onBuyStreakFreeze}
              disabled={xp < STREAK_FREEZE_COST}
              className="text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#2d2a26] border border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              {t.buyFreezeBtn}
            </button>
          </div>

          <p className="font-note text-xs font-bold opacity-90 flex items-center gap-1">
            {isDailyGoalDone ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-300 shrink-0" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>
              {isDailyGoalDone
                ? t.dailyGoalDone
                : t.dailyGoalPendingCount(currentTierQuestionCount)}
            </span>
          </p>
        </div>

        {/* XP Point Scheme Card */}
        <div className="sticky-blue rounded-2xl p-4 flex flex-col justify-between gap-1.5">
          <span className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 mb-0.5">
            <Award className="w-4 h-4 shrink-0" />
            <span>{t.xpSchemeTitle}</span>
          </span>
          <ul className="font-note text-xs font-bold space-y-1 opacity-95">
            <li>• {t.xpSchemeRead}</li>
            <li>• {t.xpSchemeCorrect}</li>
            <li>• {t.xpSchemeCombo}</li>
            <li>• {t.xpSchemeGoal}</li>
          </ul>
        </div>
      </div>

      {/* Incoming 1v1 Duel Banner */}
      {incomingDuel && duelPackObj && !activePack && (
        <div className="rounded-2xl p-4 sm:p-5 bg-[#fde047] dark:bg-[#3f3312] text-[#2d2a26] dark:text-[#fef08a] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[4px_4px_0px_#2d2a26] dark:shadow-[4px_4px_0px_#000000] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <span className="w-10 h-10 rounded-xl bg-white dark:bg-[#1e1c19] text-rose-600 dark:text-rose-400 border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0">
              <Swords className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h3 className="font-handwriting text-2xl font-bold leading-tight">
                {t.duelBannerTitle} — {duelPackObj.title}
              </h3>
              <p className="font-note text-sm font-bold opacity-95">
                {t.duelBannerDesc(
                  incomingDuel.challengerName,
                  incomingDuel.targetScore,
                  incomingDuel.totalQuestions,
                  incomingDuel.targetTimeSec
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => startPack(duelPackObj, incomingDuel)}
              className="px-3.5 py-2 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-extrabold text-xs sm:text-sm border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] cursor-pointer inline-flex items-center gap-1.5"
            >
              <Swords className="w-4 h-4" />
              <span>{t.duelAcceptBtn}</span>
            </button>
            <button
              type="button"
              onClick={onDismissDuel}
              aria-label={t.duelDismissBtn}
              className="p-2 rounded-xl bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border-2 border-[#2d2a26] dark:border-[#e7decb] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Out of Hearts Alert */}
      {hearts <= 0 && !activePack && (
        <div className="rounded-2xl p-4 bg-rose-100 dark:bg-rose-950/80 border-2 border-rose-600 dark:border-rose-400 text-rose-950 dark:text-rose-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Heart className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold text-sm">{t.heartEmptyTitle}</p>
              <p className="font-note text-xs sm:text-sm opacity-90">{t.heartEmptyDesc}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSubTab('study')}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] text-xs font-extrabold border-2 border-[#2d2a26] dark:border-[#e7decb] cursor-pointer shrink-0"
          >
            {t.subtabStudy}
          </button>
        </div>
      )}

      {/* ACTIVE QUIZ PLAYER */}
      {activePack ? (
        <div
          className={`scrap-card rounded-2xl p-4 sm:p-6 space-y-5 transition-shadow duration-300 ${
            isOnFire
              ? 'ring-2 ring-orange-500/85 shadow-[0_0_24px_rgba(249,115,22,0.32),5px_5px_0px_#2d2a26]'
              : ''
          }`}
        >
          {/* Quiz Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#f4efe6] dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold text-[#2d2a26] dark:text-[#f5f0e6]">
                {activePack.subject}
              </span>
              <span className="font-note text-sm font-bold text-stone-700 dark:text-stone-300">
                {t.questionProgress(qIndex + 1, activePack.questions.length)}
              </span>
              {activeDuel && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-xs font-extrabold">
                  <Swords className="w-3 h-3" />
                  <span>vs {activeDuel.challengerName}</span>
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {isOnFire ? (
                <span className="animate-fire-badge inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white border-2 border-[#2d2a26] text-xs font-extrabold">
                  <Flame className="w-4 h-4 fill-amber-200 text-amber-100 animate-fire-flicker shrink-0" />
                  <span>{t.onFireBadge}</span>
                </span>
              ) : combo > 0 ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#fef08a] text-[#2d2a26] border border-[#2d2a26] text-xs font-extrabold">
                  <Flame className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                  <span>{t.comboBadge(combo)}</span>
                </span>
              ) : null}

              {speedMode && (
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold ${
                    timeLeft <= 5
                      ? 'bg-rose-500 text-white'
                      : 'bg-[#bae6fd] text-[#2d2a26]'
                  }`}
                >
                  <Timer className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.timerRemaining(timeLeft)}</span>
                </span>
              )}

              <button
                type="button"
                onClick={() => setActivePack(null)}
                className="px-2.5 py-1 rounded-lg bg-stone-100 dark:bg-[#2a2723] text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] cursor-pointer"
              >
                {t.quitQuizBtn}
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-stone-200 dark:bg-[#2a2723] border border-[#2d2a26] dark:border-[#e7decb] overflow-hidden">
            <div
              className="h-full bg-[#fde047] transition-all duration-300"
              style={{
                width: `${((qIndex + (isAnswered ? 1 : 0)) / activePack.questions.length) * 100}%`,
              }}
            />
          </div>

          {/* Question */}
          {(() => {
            const currentQ = activePack.questions[qIndex];
            return (
              <div className="space-y-4">
                <h3 className="font-bold text-base sm:text-lg text-[#2d2a26] dark:text-[#f5f0e6] leading-snug">
                  {currentQ.question}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQ.options.map((opt, idx) => {
                    const letter = String.fromCharCode(65 + idx);
                    const isCorrectOpt = idx === currentQ.correctIndex;
                    const isPicked = idx === selectedOption;

                    let optionStyle =
                      'bg-[#fffdf9] dark:bg-[#24211d] hover:bg-[#fef08a] dark:hover:bg-[#3f3312] text-[#2d2a26] dark:text-[#f5f0e6]';
                    if (isAnswered) {
                      if (isCorrectOpt) {
                        optionStyle =
                          'bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-950 dark:text-emerald-100 border-emerald-700';
                      } else if (isPicked && !isCorrectOpt) {
                        optionStyle =
                          'bg-rose-200 dark:bg-rose-950 text-rose-950 dark:text-rose-100 border-rose-700';
                      } else {
                        optionStyle =
                          'bg-stone-100 dark:bg-[#1e1c19] text-stone-500 dark:text-stone-400 opacity-70';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSelectOption(idx)}
                        className={`text-left p-3.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] font-semibold text-sm flex items-start gap-2.5 transition ${
                          isAnswered ? 'cursor-default' : 'cursor-pointer hover:-translate-y-0.5'
                        } ${optionStyle}`}
                      >
                        <span className="w-6 h-6 rounded-md bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold flex items-center justify-center shrink-0">
                          {letter}
                        </span>
                        <span className="min-w-0 flex-1 break-words">{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Panel */}
                {isAnswered && (
                  <div
                    ref={feedbackRef}
                    className={`rounded-xl p-4 border-2 space-y-3 ${
                      lastAnswerMeta?.correct
                        ? 'bg-[#bbf7d0]/80 dark:bg-emerald-950/70 border-emerald-700 text-emerald-950 dark:text-emerald-100'
                        : 'bg-rose-100 dark:bg-rose-950/70 border-rose-700 text-rose-950 dark:text-rose-100'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 font-extrabold text-sm">
                        {lastAnswerMeta?.correct ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700 dark:text-emerald-300 shrink-0" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-700 dark:text-rose-300 shrink-0" />
                        )}
                        <span>
                          {lastAnswerMeta?.correct
                            ? `${t.correctFeedback} +${lastAnswerMeta.xpGained} XP`
                            : timedOut
                              ? t.timeoutFeedback
                              : t.wrongFeedback}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {lastAnswerMeta?.onFireMultiplier && (
                          <span className="animate-fire-badge inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-[#2d2a26] text-[11px] font-extrabold border border-[#2d2a26]">
                            <Flame className="w-3 h-3 fill-current animate-fire-flicker shrink-0" />
                            <span>{t.onFireBadge}</span>
                          </span>
                        )}
                        {lastAnswerMeta?.gotComboBonus && (
                          <span className="px-2 py-0.5 rounded-full bg-orange-400 text-[#2d2a26] text-[11px] font-extrabold border border-[#2d2a26]">
                            {t.comboBonusTag}
                          </span>
                        )}
                        {lastAnswerMeta?.gotSpeedBonus && (
                          <span className="px-2 py-0.5 rounded-full bg-[#bae6fd] text-[#2d2a26] text-[11px] font-extrabold border border-[#2d2a26]">
                            {t.speedBonusTag}
                          </span>
                        )}
                      </div>
                    </div>

                    <p className="font-note text-xs sm:text-sm opacity-95">
                      {currentQ.explanation}
                    </p>

                    <div className="pt-1 flex justify-start sm:justify-end">
                      <button
                        type="button"
                        onClick={handleNextOrFinish}
                        className="w-full sm:w-auto min-w-[180px] px-5 py-2.5 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-extrabold text-sm border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] cursor-pointer inline-flex items-center justify-center gap-2 transition hover:-translate-y-0.5 active:translate-y-0"
                      >
                        <span>
                          {qIndex >= activePack.questions.length - 1 || hearts <= 0
                            ? t.finishQuizBtn
                            : t.nextQuestionBtn}
                        </span>
                        <ArrowRight className="w-4 h-4 shrink-0" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })()}
        </div>
      ) : result ? (
        /* QUIZ RESULT & 1v1 DUEL SHARE SCREEN */
        <div className="scrap-card rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="washi-tape washi-tape-teal" />
          <div className="text-center space-y-2">
            <span className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26]">
              <Trophy className="w-7 h-7" />
            </span>
            <h3 className="font-handwriting text-3xl sm:text-4xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
              {t.resultTitle}
            </h3>
            <p className="font-note text-base font-bold text-stone-700 dark:text-stone-300">
              {result.pack.subject} — {result.pack.title}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sticky-yellow rounded-xl p-3.5 text-center">
              <p className="font-extrabold text-lg">
                {t.resultScore(result.correctCount, result.totalQuestions)}
              </p>
            </div>
            <div className="sticky-blue rounded-xl p-3.5 text-center">
              <p className="font-extrabold text-lg">{t.resultTime(result.elapsedSec)}</p>
            </div>
            <div className="sticky-green rounded-xl p-3.5 text-center">
              <p className="font-extrabold text-lg">
                {t.resultXpEarned(result.totalXpAwarded)}
              </p>
            </div>
          </div>

          {result.dailyGoalAchieved && (
            <div className="rounded-xl p-3 bg-[#bbf7d0] dark:bg-emerald-950 border-2 border-[#2d2a26] dark:border-emerald-400 text-emerald-950 dark:text-emerald-100 text-center font-extrabold text-sm flex items-center justify-center gap-2">
              <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
              <span>{t.resultDailyBonus}</span>
            </div>
          )}

          {/* 1v1 Duel Result Comparison */}
          {result.duel && (
            <div className="rounded-xl p-4 bg-[#fbcfe8] dark:bg-[#421c30] text-[#2d2a26] dark:text-[#fbcfe8] border-2 border-[#2d2a26] dark:border-[#e7decb] text-center space-y-1">
              <p className="font-extrabold text-base flex items-center justify-center gap-2">
                <Swords className="w-5 h-5 shrink-0" />
                <span>
                  {result.correctCount > result.duel.targetScore ||
                  (result.correctCount === result.duel.targetScore &&
                    result.elapsedSec < result.duel.targetTimeSec)
                    ? t.duelWin(result.duel.challengerName)
                    : result.correctCount === result.duel.targetScore &&
                        result.elapsedSec === result.duel.targetTimeSec
                      ? t.duelDraw(result.duel.challengerName)
                      : t.duelLose(result.duel.challengerName)}
                </span>
              </p>
              <p className="font-note text-xs sm:text-sm font-bold opacity-90">
                {playerName}: {result.correctCount}/{result.totalQuestions} ({result.elapsedSec}s)
                {' vs '}
                {result.duel.challengerName}: {result.duel.targetScore}/{result.duel.totalQuestions}{' '}
                ({result.duel.targetTimeSec}s)
              </p>
            </div>
          )}

          {/* Share 1v1 Duel Link */}
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleShareDuelLink(result)}
              className="px-4 py-2.5 rounded-xl bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#2d2a26] font-extrabold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] inline-flex items-center gap-2 cursor-pointer"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span>{t.shareDuelBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => startPack(result.pack, result.duel)}
              className="px-4 py-2.5 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-extrabold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>{t.playAgainBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setShareUrl(null);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] font-bold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] cursor-pointer"
            >
              {t.backToPacksBtn}
            </button>
          </div>

          {shareUrl && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#f4efe6] dark:bg-[#171512] p-3 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb]">
              <input
                type="text"
                readOnly
                value={shareUrl}
                onFocus={(e) => e.target.select()}
                className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-mono text-[#2d2a26] dark:text-[#f5f0e6]"
              />
              <button
                type="button"
                onClick={() => handleShareDuelLink(result)}
                className="px-3 py-1.5 rounded-lg bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-bold text-xs border border-[#2d2a26] inline-flex items-center justify-center gap-1 cursor-pointer shrink-0"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>{t.copyAgainBtn}</span>
              </button>
            </div>
          )}
        </div>
      ) : (
        /* SUB-TABS: QUIZ PACKS | STUDY CARDS | WEEKLY LEAGUE */
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'quiz', label: t.subtabQuiz, icon: Brain },
                { id: 'study', label: t.subtabStudy, icon: BookOpenCheck },
                { id: 'league', label: t.subtabLeague, icon: Trophy },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = subTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSubTab(id)}
                  className={`px-4 py-2 rounded-xl border-2 text-xs sm:text-sm font-extrabold inline-flex items-center gap-2 cursor-pointer transition ${
                    active
                      ? 'bg-[#FACC15] text-[#0A1128] border-[#142688] dark:border-[#FACC15] shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] -translate-y-0.5'
                      : 'bg-white dark:bg-[#111D3B] text-[#0F172A] dark:text-[#E2E8F0] border-[#142688]/50 dark:border-[#2E5BFF]/45 hover:bg-[#EFF6FF] dark:hover:bg-[#182952]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* SUBTAB 1: QUIZ PACKS */}
          {subTab === 'quiz' && (
            <div className="space-y-4">
              {/* Optional Timer Challenge Toggle */}
              <div className="scrap-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#bae6fd] text-[#2d2a26] border-2 border-[#2d2a26] flex items-center justify-center shrink-0">
                    <Timer className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-[#2d2a26] dark:text-[#f5f0e6]">
                      {t.speedModeLabel}
                    </p>
                    <p className="font-note text-xs text-stone-600 dark:text-stone-400">
                      {t.speedModeHint}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={speedMode}
                  onClick={() => setSpeedMode((prev) => !prev)}
                  className={`w-12 h-7 rounded-full border-2 border-[#2d2a26] dark:border-[#e7decb] p-0.5 transition cursor-pointer shrink-0 ${
                    speedMode ? 'bg-[#bbf7d0]' : 'bg-stone-300 dark:bg-stone-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-[#2d2a26] dark:bg-[#f5f0e6] transition-transform ${
                      speedMode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dailyQuizPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className={`${STICKY_CLASS_MAP[pack.colorVariant]} rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4`}
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-lg bg-white/85 dark:bg-[#1e1c19]/85 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold">
                          {pack.subject}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-extrabold opacity-90">
                          <Sparkles className="w-3 h-3 shrink-0" />
                          <span>
                            {t.questionsCount(pack.questions.length)} •{' '}
                            {t.tierDifficulty[quizProgress.leagueTier]}
                          </span>
                        </span>
                      </div>
                      <h3 className="font-handwriting text-2xl font-bold leading-snug">
                        {pack.title}
                      </h3>
                      <p className="font-note text-xs sm:text-sm font-semibold opacity-90">
                        {pack.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => startPack(pack, null)}
                      className="w-full py-2.5 px-3 rounded-xl bg-white dark:bg-[#1e1c19] hover:bg-[#fde047] dark:hover:bg-[#3f3312] text-[#2d2a26] dark:text-[#f5f0e6] font-extrabold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] cursor-pointer transition"
                    >
                      {t.startQuizBtn(pack.questions.length)}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SUBTAB 2: STUDY CARDS (+10 XP & RESTORE HEARTS) */}
          {subTab === 'study' && (
            <div className="space-y-4">
              <div className="scrap-card rounded-2xl p-4">
                <h3 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>{t.studyCardTitle}</span>
                </h3>
                <p className="font-note text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-0.5">
                  {t.studyCardSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {INITIAL_STUDY_CARDS.map((card) => {
                  const readToday = Boolean(
                    todayYmd && quizProgress.readStudyCardDates[card.id] === todayYmd
                  );
                  const canRestoreHeart = hearts < MAX_HEARTS;

                  return (
                    <div
                      key={card.id}
                      className={`${STICKY_CLASS_MAP[card.colorVariant]} rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-lg bg-white/85 dark:bg-[#1e1c19]/85 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold">
                            {card.subject}
                          </span>
                          {readToday && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-white/85 dark:bg-[#1e1c19]/85 text-emerald-800 dark:text-emerald-300 border border-[#2d2a26]">
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>{t.studyCardAlreadyRead}</span>
                            </span>
                          )}
                        </div>
                        <h4 className="font-handwriting text-2xl font-bold leading-snug">
                          {card.title}
                        </h4>
                        <p className="font-note text-xs sm:text-sm font-semibold opacity-95">
                          {card.summary}
                        </p>
                        <ul className="space-y-1 text-xs font-bold bg-white/60 dark:bg-black/20 p-2.5 rounded-xl border border-[#2d2a26]/25">
                          {card.keyPoints.map((pt, i) => (
                            <li key={i}>• {pt}</li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => onCompleteStudyCard(card.id, todayYmd, nowMs)}
                        disabled={readToday && !canRestoreHeart}
                        className="w-full py-2 px-3 rounded-xl bg-white dark:bg-[#1e1c19] hover:bg-[#bbf7d0] dark:hover:bg-emerald-950 text-[#2d2a26] dark:text-[#f5f0e6] font-extrabold text-xs border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition"
                      >
                        {readToday
                          ? canRestoreHeart
                            ? t.studyCardReviewHeart
                            : t.studyCardAlreadyRead
                          : t.studyCardReadDone}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SUBTAB 3: WEEKLY LEAGUE (16 CLASSMATES, TOP 5 PROMOTE) */}
          {subTab === 'league' && (
            <div className="scrap-card rounded-2xl p-4 sm:p-6 space-y-4">
              <div className="washi-tape" />
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
                      {quizProgress.leagueTier === 'gold' ? (
                        <Crown className="w-6 h-6 text-amber-500 shrink-0" />
                      ) : (
                        <Medal className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0" />
                      )}
                      <span>{t.tiers[quizProgress.leagueTier]}</span>
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#fde047] text-[#2d2a26] border border-[#2d2a26] text-xs font-extrabold">
                      {t.yourRankLabel(userRank)}
                    </span>
                  </div>
                  <p className="font-note text-xs sm:text-sm text-stone-700 dark:text-stone-300 mt-0.5">
                    {t.leagueSubtitle}
                  </p>
                </div>

                {userRank <= PROMOTION_TOP_N && quizProgress.leagueTier !== 'gold' && (
                  <button
                    type="button"
                    onClick={() => onPromoteLeague(userRank)}
                    className="px-3.5 py-2 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-extrabold text-xs border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <ArrowUp className="w-4 h-4 shrink-0" />
                    <span>{t.promoteNowBtn}</span>
                  </button>
                )}
              </div>

              {/* Tier Progression Indicator */}
              <div className="grid grid-cols-3 gap-2">
                {(['bronze', 'silver', 'gold'] as LeagueTier[]).map((tier) => {
                  const isCurrent = quizProgress.leagueTier === tier;
                  return (
                    <div
                      key={tier}
                      className={`rounded-xl p-2.5 text-center border-2 text-xs font-extrabold ${
                        isCurrent
                          ? 'bg-[#fde047] text-[#2d2a26] border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26]'
                          : 'bg-[#f4efe6] dark:bg-[#171512] text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700'
                      }`}
                    >
                      <div>{t.tiers[tier]}</div>
                      <div className="text-[10px] font-bold opacity-80 mt-0.5">
                        {t.questionsCount(TIER_QUESTION_COUNT[tier])} • {t.tierDifficulty[tier]}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Promotion Zone Header */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#bbf7d0] dark:bg-emerald-950 text-emerald-950 dark:text-emerald-200 border border-[#2d2a26] dark:border-emerald-400 text-xs font-extrabold">
                <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                <span>{t.promotionZoneLabel}</span>
              </div>

              {/* Classmate League List */}
              <div className="space-y-2">
                {leagueRanking.map((member, idx) => {
                  const rank = idx + 1;
                  const inPromo = rank <= PROMOTION_TOP_N;
                  return (
                    <div
                      key={member.id}
                      className={`px-3 py-2.5 rounded-xl border-2 flex items-center justify-between gap-2 transition ${
                        member.isUser
                          ? 'bg-[#fde047] dark:bg-[#3f3312] text-[#2d2a26] dark:text-[#fef08a] border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26]'
                          : inPromo
                            ? 'bg-[#bbf7d0]/45 dark:bg-emerald-950/35 text-[#2d2a26] dark:text-[#f5f0e6] border-emerald-600/50'
                            : 'bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] border-stone-300 dark:border-stone-700'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-lg border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold flex items-center justify-center shrink-0 ${
                            rank === 1
                              ? 'bg-amber-400 text-[#2d2a26]'
                              : rank === 2
                                ? 'bg-stone-200 text-[#2d2a26]'
                                : rank === 3
                                  ? 'bg-orange-300 text-[#2d2a26]'
                                  : 'bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6]'
                          }`}
                        >
                          #{rank}
                        </span>
                        <div className="min-w-0">
                          <p className="font-bold text-sm truncate flex items-center gap-1.5">
                            <span className="truncate">{member.name}</span>
                            {member.isUser && (
                              <span className="px-1.5 py-0.5 rounded bg-[#2d2a26] text-white text-[10px] font-extrabold shrink-0">
                                {t.youTag}
                              </span>
                            )}
                          </p>
                          <p className="font-note text-[11px] opacity-80 flex items-center gap-1">
                            <Flame className="w-3 h-3 text-orange-500 shrink-0" />
                            <span>{t.streakDays(member.streak)}</span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {inPromo && (
                          <ArrowUp className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                        )}
                        <span className="px-2.5 py-1 rounded-lg bg-white/90 dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-extrabold whitespace-nowrap">
                          {member.weeklyXp} XP
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
