import { LeagueTier, Locale, QuizProgressState } from '@/domain/entities/classHub';
import { UseCaseResult } from '@/application/usecases/classHubUseCases';
import { TRANSLATIONS } from '@/domain/services/i18n';

export const MAX_HEARTS = 5;
export const HEART_COOLDOWN_MS = 15 * 60 * 1000; // 15 minutes per heart
export const STUDY_CARD_XP = 10;
export const CORRECT_ANSWER_XP = 15;
export const COMBO_TRIGGER_COUNT = 3;
export const COMBO_BONUS_XP = 10;
export const SPEED_BONUS_XP = 5;
export const DAILY_GOAL_XP = 50;
export const STREAK_FREEZE_COST = 100;
export const QUIZ_TIMER_SECONDS = 20;
export const SPEED_BONUS_MIN_REMAINING_SEC = 12; // answered within 8s

function parseYmdToUtcDay(ymd: string): number | null {
  const parts = ymd.split('-').map(Number);
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86_400_000);
}

export function getEffectiveHearts(
  progress: QuizProgressState,
  todayYmd: string,
  nowMs: number
): { hearts: number; nextRechargeInSec: number | null } {
  if (todayYmd && progress.lastHeartResetDate !== todayYmd) {
    return { hearts: MAX_HEARTS, nextRechargeInSec: null };
  }

  const baseHearts = Math.max(0, Math.min(MAX_HEARTS, progress.hearts));
  if (baseHearts >= MAX_HEARTS || !progress.lastHeartLostAt) {
    return { hearts: baseHearts, nextRechargeInSec: null };
  }

  const elapsed = Math.max(0, nowMs - progress.lastHeartLostAt);
  const recovered = Math.floor(elapsed / HEART_COOLDOWN_MS);
  const currentHearts = Math.min(MAX_HEARTS, baseHearts + recovered);

  if (currentHearts >= MAX_HEARTS) {
    return { hearts: MAX_HEARTS, nextRechargeInSec: null };
  }

  const remainderMs = HEART_COOLDOWN_MS - (elapsed % HEART_COOLDOWN_MS);
  return {
    hearts: currentHearts,
    nextRechargeInSec: Math.ceil(remainderMs / 1000),
  };
}

export function loseHeartUseCase(
  progress: QuizProgressState,
  todayYmd: string,
  nowMs: number
): QuizProgressState {
  const { hearts } = getEffectiveHearts(progress, todayYmd, nowMs);
  const nextHearts = Math.max(0, hearts - 1);
  return {
    ...progress,
    hearts: nextHearts,
    lastHeartLostAt:
      nextHearts < MAX_HEARTS ? (progress.lastHeartLostAt ?? nowMs) : null,
    lastHeartResetDate: todayYmd || progress.lastHeartResetDate,
  };
}

export function completeStudyCardUseCase(
  progress: QuizProgressState,
  cardId: string,
  todayYmd: string,
  nowMs: number,
  locale: Locale = 'id'
): UseCaseResult<{
  progress: QuizProgressState;
  xpAwarded: number;
  heartRestored: boolean;
}> {
  const t = TRANSLATIONS[locale].toast;
  const { hearts } = getEffectiveHearts(progress, todayYmd, nowMs);
  const alreadyReadToday = Boolean(todayYmd && progress.readStudyCardDates[cardId] === todayYmd);
  const xpAwarded = alreadyReadToday ? 0 : STUDY_CARD_XP;
  const heartRestored = hearts < MAX_HEARTS;
  const nextHearts = heartRestored ? Math.min(MAX_HEARTS, hearts + 1) : hearts;

  const nextProgress: QuizProgressState = {
    ...progress,
    hearts: nextHearts,
    lastHeartLostAt: nextHearts >= MAX_HEARTS ? null : progress.lastHeartLostAt ?? nowMs,
    lastHeartResetDate: todayYmd || progress.lastHeartResetDate,
    weeklyXp: progress.weeklyXp + xpAwarded,
    readStudyCardDates: todayYmd
      ? { ...progress.readStudyCardDates, [cardId]: todayYmd }
      : progress.readStudyCardDates,
  };

  let message: string;
  if (xpAwarded > 0 && heartRestored) {
    message = t.studyCardXpAndHeart(xpAwarded);
  } else if (xpAwarded > 0) {
    message = t.studyCardXpOnly(xpAwarded);
  } else if (heartRestored) {
    message = t.studyCardHeartOnly;
  } else {
    message = t.studyCardReviewed;
  }

  return {
    ok: true,
    data: {
      progress: nextProgress,
      xpAwarded,
      heartRestored,
    },
    message,
  };
}

export function completeQuizPackUseCase(
  progress: QuizProgressState,
  sessionXp: number,
  todayYmd: string,
  locale: Locale = 'id'
): UseCaseResult<{
  progress: QuizProgressState;
  totalXpAwarded: number;
  dailyGoalAchieved: boolean;
  usedStreakFreeze: boolean;
}> {
  const t = TRANSLATIONS[locale].toast;
  const isFirstGoalToday = Boolean(todayYmd && progress.dailyGoalCompletedDate !== todayYmd);

  let nextStreak = progress.streak;
  let nextFreezes = progress.streakFreezes;
  let usedStreakFreeze = false;
  let bonusXp = 0;

  if (isFirstGoalToday) {
    bonusXp = DAILY_GOAL_XP;
    const todayDay = parseYmdToUtcDay(todayYmd);
    const lastDay = progress.lastGoalDate ? parseYmdToUtcDay(progress.lastGoalDate) : null;

    if (todayDay !== null && lastDay !== null) {
      const diff = todayDay - lastDay;
      if (diff === 1) {
        nextStreak = progress.streak + 1;
      } else if (diff === 2 && progress.streakFreezes > 0) {
        nextStreak = progress.streak + 1;
        nextFreezes = progress.streakFreezes - 1;
        usedStreakFreeze = true;
      } else if (diff > 1) {
        nextStreak = 1;
      }
    } else {
      nextStreak = progress.streak + 1;
    }
  }

  const totalXpAwarded = sessionXp + bonusXp;
  const nextProgress: QuizProgressState = {
    ...progress,
    streak: nextStreak,
    streakFreezes: nextFreezes,
    lastGoalDate: isFirstGoalToday ? todayYmd : progress.lastGoalDate,
    dailyGoalCompletedDate: isFirstGoalToday ? todayYmd : progress.dailyGoalCompletedDate,
    weeklyXp: progress.weeklyXp + totalXpAwarded,
    completedPacksCount: progress.completedPacksCount + 1,
  };

  const message = isFirstGoalToday
    ? usedStreakFreeze
      ? t.quizDailyGoalFreeze(totalXpAwarded, nextStreak)
      : t.quizDailyGoalDone(totalXpAwarded, nextStreak)
    : t.quizCompleted(totalXpAwarded);

  return {
    ok: true,
    data: {
      progress: nextProgress,
      totalXpAwarded,
      dailyGoalAchieved: isFirstGoalToday,
      usedStreakFreeze,
    },
    message,
  };
}

export function buyStreakFreezeUseCase(
  progress: QuizProgressState,
  currentXp: number,
  locale: Locale = 'id'
): UseCaseResult<{ progress: QuizProgressState; xpSpent: number }> {
  const t = TRANSLATIONS[locale].toast;
  if (currentXp < STREAK_FREEZE_COST) {
    return {
      ok: false,
      message: t.freezeNotEnoughXp(STREAK_FREEZE_COST),
    };
  }

  return {
    ok: true,
    data: {
      progress: {
        ...progress,
        streakFreezes: progress.streakFreezes + 1,
      },
      xpSpent: STREAK_FREEZE_COST,
    },
    message: t.freezePurchased(STREAK_FREEZE_COST),
  };
}

export const PROMOTION_TOP_N = 3;

export function promoteLeagueUseCase(
  progress: QuizProgressState,
  currentRank: number,
  locale: Locale = 'id'
): UseCaseResult<QuizProgressState> {
  const t = TRANSLATIONS[locale].toast;
  if (progress.leagueTier === 'gold') {
    return { ok: false, message: t.leagueAlreadyGold };
  }
  if (currentRank > PROMOTION_TOP_N) {
    return { ok: false, message: t.leagueNeedTop3 };
  }

  const nextTier: LeagueTier = progress.leagueTier === 'bronze' ? 'silver' : 'gold';
  return {
    ok: true,
    data: {
      ...progress,
      leagueTier: nextTier,
      weeklyXp: Math.floor(progress.weeklyXp * 0.25),
    },
    message: t.leaguePromoted(TRANSLATIONS[locale].latihan.tiers[nextTier]),
  };
}
