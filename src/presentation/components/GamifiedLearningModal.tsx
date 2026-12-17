'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Gift,
  Lock,
  Map,
  Medal,
  Play,
  Rocket,
  RotateCcw,
  Snowflake,
  Sparkles,
  Star,
  Store,
  Timer,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import { Locale } from '@/domain/entities/classHub';
import {
  BASE_LEADERBOARD,
  GamifiedProgress,
  LIVE_SAMPLE_QUESTIONS,
  loadGamifiedProgress,
  PATH_LEVELS,
  PathChestLevel,
  PHYSICS_QUESTIONS,
  QuizQuestion,
  saveGamifiedProgress,
} from '@/infrastructure/data/gamifiedData';

interface GamifiedLearningModalProps {
  isOpen: boolean;
  locale: Locale;
  userEmail?: string;
  onClose: () => void;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

type GamifiedTab = 'path' | 'live' | 'leaderboard' | 'shop';

interface ActiveQuizSession {
  mode: 'path' | 'live';
  topic: string;
  levelId: number | null;
  questions: QuizQuestion[];
  index: number;
  correctCount: number;
  combo: number;
  xpEarned: number;
  timeLeft: number;
  selectedIdx: number | null; // null = unanswered, -1 = timeout, >=0 = chosen
  finished: boolean;
  coinsEarned: number;
  accuracy: number;
  earnedStars: number;
  nextLevelId: number | null;
  unlockedNewLevelTitle: string | null;
  autoAdvanceSec: number | null;
}

const OPTION_COLORS = [
  'bg-sky-500 hover:bg-sky-400 border-sky-700 shadow-[0_4px_0_#0369a1] text-white',
  'bg-emerald-500 hover:bg-emerald-400 border-emerald-700 shadow-[0_4px_0_#15803d] text-white',
  'bg-amber-400 hover:bg-amber-300 border-amber-600 shadow-[0_4px_0_#b45309] text-slate-900',
  'bg-rose-500 hover:bg-rose-400 border-rose-700 shadow-[0_4px_0_#be123c] text-white',
];

export function GamifiedLearningModal({
  isOpen,
  locale,
  userEmail,
  onClose,
  onNotify,
}: GamifiedLearningModalProps) {
  if (!isOpen) return null;

  return (
    <GamifiedLearningContent
      locale={locale}
      userEmail={userEmail}
      onClose={onClose}
      onNotify={onNotify}
    />
  );
}

function GamifiedLearningContent({
  locale,
  userEmail,
  onClose,
  onNotify,
}: Omit<GamifiedLearningModalProps, 'isOpen'>) {
  const isEn = locale === 'en';
  const [progress, setProgress] = useState<GamifiedProgress>(() => loadGamifiedProgress());
  const [activeTab, setActiveTab] = useState<GamifiedTab>('path');
  const [roomCode, setRoomCode] = useState('482910');
  const [quiz, setQuiz] = useState<ActiveQuizSession | null>(null);

  const updateProgress = useCallback((updater: (prev: GamifiedProgress) => GamifiedProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveGamifiedProgress(next);
      return next;
    });
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (quiz) setQuiz(null);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [quiz, onClose]);

  const startQuiz = useCallback(
    (
      mode: 'path' | 'live',
      topic: string,
      questions: QuizQuestion[],
      levelId: number | null = null
    ) => {
      setQuiz({
        mode,
        topic,
        levelId,
        questions,
        index: 0,
        correctCount: 0,
        combo: 0,
        xpEarned: 0,
        timeLeft: 15,
        selectedIdx: null,
        finished: false,
        coinsEarned: 0,
        accuracy: 0,
        earnedStars: 0,
        nextLevelId: null,
        unlockedNewLevelTitle: null,
        autoAdvanceSec: null,
      });
    },
    []
  );

  const startPathLevel = useCallback(
    (levelId: number) => {
      const lvl = PATH_LEVELS.find((l) => l.id === levelId && l.type === 'quiz');
      if (!lvl || lvl.type !== 'quiz') return;
      if (lvl.id > progress.unlockedLevel) {
        onNotify(
          isEn
            ? `Complete Level ${lvl.id - 1} first!`
            : `Selesaikan level ${lvl.id - 1} dulu ya!`,
          'error'
        );
        return;
      }
      startQuiz('path', `Level ${lvl.id}: ${lvl.title}`, lvl.questions, lvl.id);
    },
    [progress.unlockedLevel, isEn, onNotify, startQuiz]
  );

  const openChapterChest = useCallback(() => {
    const chest = PATH_LEVELS.find((l): l is PathChestLevel => l.type === 'chest');
    if (!chest) return;
    if (progress.unlockedLevel < chest.id) {
      onNotify(
        isEn
          ? 'Chapter chest unlocks after completing all Chapter 1 levels!'
          : 'Peti hadiah akan terbuka setelah semua level Bab 1 selesai!',
        'error'
      );
      return;
    }
    if (progress.chestClaimed) {
      onNotify(
        isEn
          ? 'Chapter 1 chest reward already claimed!'
          : 'Hadiah Bab 1 sudah kamu klaim! Kamu hebat!',
        'success'
      );
      return;
    }

    updateProgress((prev) => ({
      ...prev,
      chestClaimed: true,
      xp: prev.xp + chest.rewardXp,
      coins: prev.coins + chest.rewardCoins,
      dailyXp: prev.dailyXp + chest.rewardXp,
    }));
    setQuiz(null);
    onNotify(
      isEn
        ? `Congrats! Earned +${chest.rewardXp} XP & +${chest.rewardCoins} Coins from Chapter 1 Chest!`
        : `Selamat! Kamu dapat +${chest.rewardXp} XP & +${chest.rewardCoins} Koin dari Peti Bab 1!`,
      'success'
    );
  }, [progress.unlockedLevel, progress.chestClaimed, isEn, onNotify, updateProgress]);

  const handleSelectAnswer = useCallback((selectedIdx: number) => {
    setQuiz((prev) => {
      if (!prev || prev.finished || prev.selectedIdx !== null) return prev;
      const currentQ = prev.questions[prev.index];
      const isCorrect = selectedIdx === currentQ.correct;
      const nextCombo = isCorrect ? prev.combo + 1 : 0;
      const multiplier = nextCombo >= 3 ? 2 : nextCombo >= 2 ? 1.5 : 1;
      const gained = isCorrect ? Math.round(15 * multiplier) + prev.timeLeft : 0;

      return {
        ...prev,
        selectedIdx,
        correctCount: isCorrect ? prev.correctCount + 1 : prev.correctCount,
        combo: nextCombo,
        xpEarned: prev.xpEarned + gained,
      };
    });
  }, []);

  // Per-question 15-second countdown timer
  const quizIsActiveQuestion = Boolean(quiz && !quiz.finished && quiz.selectedIdx === null);
  useEffect(() => {
    if (!quizIsActiveQuestion) return;
    const timer = setInterval(() => {
      setQuiz((prev) => {
        if (!prev || prev.finished || prev.selectedIdx !== null) return prev;
        if (prev.timeLeft <= 1) {
          return { ...prev, timeLeft: 0, selectedIdx: -1, combo: 0 };
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [quizIsActiveQuestion]);

  const handleNextQuestion = useCallback(() => {
    if (!quiz) return;
    const nextIdx = quiz.index + 1;
    if (nextIdx < quiz.questions.length) {
      setQuiz((prev) =>
        prev
          ? {
              ...prev,
              index: nextIdx,
              timeLeft: 15,
              selectedIdx: null,
            }
          : null
      );
      return;
    }

    // Finish quiz & compute rewards
    const coinsEarned = Math.max(5, Math.floor(quiz.xpEarned / 3));
    const accuracy = Math.round((quiz.correctCount / quiz.questions.length) * 100);
    const earnedStars = accuracy === 100 ? 3 : accuracy >= 60 ? 2 : 1;

    let nextLevelId: number | null = null;
    let unlockedNewLevelTitle: string | null = null;
    let autoAdvanceSec: number | null = null;

    if (quiz.mode === 'path' && quiz.levelId !== null) {
      const nextLvl = PATH_LEVELS.find((l) => l.id === quiz.levelId! + 1);
      if (nextLvl) {
        nextLevelId = nextLvl.id;
        if (nextLvl.id > progress.unlockedLevel) {
          unlockedNewLevelTitle =
            nextLvl.type === 'chest'
              ? nextLvl.title
              : `Level ${nextLvl.id} — ${nextLvl.title}`;
        }
        if (nextLvl.type === 'quiz') {
          autoAdvanceSec = 5;
        }
      }
    }

    updateProgress((prev) => {
      const nextCompleted = { ...prev.completedLevels };
      let nextUnlocked = prev.unlockedLevel;
      if (quiz.mode === 'path' && quiz.levelId !== null) {
        nextCompleted[quiz.levelId] = Math.max(nextCompleted[quiz.levelId] || 0, earnedStars);
        if (nextLevelId && nextLevelId > nextUnlocked) {
          nextUnlocked = nextLevelId;
        }
      }
      return {
        ...prev,
        xp: prev.xp + quiz.xpEarned,
        coins: prev.coins + coinsEarned,
        dailyXp: prev.dailyXp + quiz.xpEarned,
        completedLevels: nextCompleted,
        unlockedLevel: nextUnlocked,
      };
    });

    setQuiz((prev) =>
      prev
        ? {
            ...prev,
            finished: true,
            coinsEarned,
            accuracy,
            earnedStars,
            nextLevelId,
            unlockedNewLevelTitle,
            autoAdvanceSec,
          }
        : null
    );
  }, [quiz, progress.unlockedLevel, updateProgress]);

  const handleContinueNextLevel = useCallback(() => {
    if (!quiz?.nextLevelId) {
      setQuiz(null);
      return;
    }
    const nextLvl = PATH_LEVELS.find((l) => l.id === quiz.nextLevelId);
    if (!nextLvl) {
      setQuiz(null);
      return;
    }
    if (nextLvl.type === 'chest') {
      openChapterChest();
    } else {
      startQuiz('path', `Level ${nextLvl.id}: ${nextLvl.title}`, nextLvl.questions, nextLvl.id);
    }
  }, [quiz, openChapterChest, startQuiz]);

  // 5-second auto-advance countdown on path level completion
  const isAutoAdvancing = Boolean(quiz?.finished && quiz.autoAdvanceSec !== null);
  useEffect(() => {
    if (!isAutoAdvancing) return;
    const timer = setInterval(() => {
      setQuiz((prev) => {
        if (!prev || !prev.finished || prev.autoAdvanceSec === null) return prev;
        if (prev.autoAdvanceSec <= 1) {
          return { ...prev, autoAdvanceSec: 0 };
        }
        return { ...prev, autoAdvanceSec: prev.autoAdvanceSec - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isAutoAdvancing]);

  useEffect(() => {
    if (quiz?.finished && quiz.autoAdvanceSec === 0) {
      const id = setTimeout(() => handleContinueNextLevel(), 0);
      return () => clearTimeout(id);
    }
  }, [quiz?.finished, quiz?.autoAdvanceSec, handleContinueNextLevel]);

  const handleJoinLiveRoom = () => {
    const clean = roomCode.trim();
    if (clean.length < 4) {
      onNotify(
        isEn ? 'Enter a room code with at least 4 digits!' : 'Masukkan kode room minimal 4 digit!',
        'error'
      );
      return;
    }
    startQuiz('live', `Live Room #${clean}`, LIVE_SAMPLE_QUESTIONS);
  };

  const handleBuyStreakFreeze = () => {
    if (progress.coins < 100) {
      onNotify(
        isEn
          ? 'Not enough coins! Play a quiz first.'
          : 'Koin kamu belum cukup! Main kuis dulu yuk.',
        'error'
      );
      return;
    }
    updateProgress((prev) => ({
      ...prev,
      coins: prev.coins - 100,
      freeze: prev.freeze + 1,
    }));
    onNotify(
      isEn ? 'Purchased 1 Streak Freeze!' : 'Berhasil membeli 1 Streak Freeze!',
      'success'
    );
  };

  const handleResetPath = () => {
    updateProgress((prev) => ({
      ...prev,
      unlockedLevel: 1,
      completedLevels: {},
      chestClaimed: false,
    }));
    onNotify(
      isEn
        ? 'Chapter 1 progress reset! Start again from Level 1.'
        : 'Progres Bab 1 direset! Ayo mulai lagi dari Level 1.',
      'success'
    );
  };

  const totalQuizLevels = PATH_LEVELS.filter((l) => l.type === 'quiz').length;
  const completedCount = PATH_LEVELS.filter(
    (l) => l.type === 'quiz' && Boolean(progress.completedLevels[l.id])
  ).length;
  const unitPct = Math.round((completedCount / totalQuizLevels) * 100);
  const dailyPct = Math.min(100, Math.round((progress.dailyXp / progress.dailyTarget) * 100));

  const leaderboard = useMemo(() => {
    const myLabel = userEmail
      ? `${userEmail.split('@')[0]} (${isEn ? 'You' : 'Kamu'})`
      : isEn
        ? 'You'
        : 'Kamu';
    const myAvatar = (userEmail?.[0] || 'K').toUpperCase();
    return [
      ...BASE_LEADERBOARD.map((u) => ({ ...u, isMe: false })),
      {
        name: myLabel,
        avatar: myAvatar,
        xp: progress.xp,
        streak: progress.streak,
        isMe: true,
      },
    ].sort((a, b) => b.xp - a.xp);
  }, [progress.xp, progress.streak, userEmail, isEn]);

  const navItems: { id: GamifiedTab; label: string; icon: typeof Map }[] = [
    { id: 'path', label: isEn ? 'Learning Path' : 'Jalur Belajar', icon: Map },
    { id: 'live', label: 'Live Quiz', icon: Gamepad2 },
    { id: 'leaderboard', label: isEn ? 'Weekly League' : 'Liga Mingguan', icon: Trophy },
    { id: 'shop', label: isEn ? 'Item Shop' : 'Toko Item', icon: Store },
  ];

  // Full interactive Quiz Player view when a quiz session is active
  if (quiz) {
    const currentQ = quiz.questions[quiz.index];
    const progressPct = quiz.finished
      ? 100
      : Math.round((quiz.index / quiz.questions.length) * 100);
    const isCorrect =
      quiz.selectedIdx !== null && quiz.selectedIdx === currentQ?.correct;
    const multiplier = quiz.combo >= 3 ? 2 : quiz.combo >= 2 ? 1.5 : 1;

    return (
      <div
        role="dialog"
        aria-modal="true"
        className="fixed inset-0 z-[60] bg-[#f4efe6] dark:bg-[#141311] flex flex-col overflow-hidden"
      >
        {/* Quiz Header */}
        <div className="max-w-3xl w-full mx-auto px-4 py-4 flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuiz(null)}
            aria-label={isEn ? 'Close quiz' : 'Tutup kuis'}
            className="p-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex-1 bg-stone-200 dark:bg-stone-800 h-4 rounded-full overflow-hidden border border-[#2d2a26] dark:border-[#e7decb]">
            <div
              className="bg-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {!quiz.finished && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] font-black text-sm">
              <Timer className="w-4 h-4 text-orange-500" />
              <span className="tabular-nums">{quiz.timeLeft}s</span>
            </div>
          )}

          {!quiz.finished && quiz.combo >= 2 && (
            <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-purple-600 text-white text-xs font-black animate-bounce border border-[#2d2a26]">
              <Flame className="w-3.5 h-3.5" />
              <span>x{multiplier}</span>
            </div>
          )}
        </div>

        {/* Quiz Body or Result */}
        {!quiz.finished ? (
          <>
            <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-4 flex flex-col justify-center overflow-y-auto">
              <p className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-2 text-center">
                {quiz.mode === 'live' ? `LIVE • ${quiz.topic}` : quiz.topic} ({quiz.index + 1}/
                {quiz.questions.length})
              </p>
              <h2 className="text-xl sm:text-3xl font-black text-center leading-snug mb-6 sm:mb-8 text-[#2d2a26] dark:text-[#f5f0e6]">
                {currentQ.q}
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {currentQ.options.map((opt, idx) => {
                  const isChosen = quiz.selectedIdx === idx;
                  const isRightOpt = idx === currentQ.correct;
                  const dim = quiz.selectedIdx !== null && !isChosen && !isRightOpt;
                  return (
                    <button
                      key={`${quiz.index}-${idx}`}
                      type="button"
                      disabled={quiz.selectedIdx !== null}
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full p-4 sm:p-5 rounded-2xl border-2 font-black text-base sm:text-lg text-left flex items-center gap-3 transition active:translate-y-1 cursor-pointer disabled:cursor-default ${
                        OPTION_COLORS[idx % OPTION_COLORS.length]
                      } ${dim ? 'opacity-45' : ''} ${
                        quiz.selectedIdx !== null && isRightOpt
                          ? 'ring-4 ring-emerald-300 dark:ring-emerald-400'
                          : ''
                      }`}
                    >
                      <span className="w-8 h-8 rounded-xl bg-black/15 flex items-center justify-center text-sm shrink-0">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="min-w-0 break-words">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Feedback Bar */}
            {quiz.selectedIdx !== null && (
              <div
                className={`border-t-2 p-4 sm:p-5 ${
                  isCorrect
                    ? 'bg-emerald-100 dark:bg-emerald-950 border-emerald-400 dark:border-emerald-700 text-emerald-900 dark:text-emerald-100'
                    : 'bg-rose-100 dark:bg-rose-950 border-rose-400 dark:border-rose-700 text-rose-900 dark:text-rose-100'
                }`}
              >
                <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 text-white ${
                        isCorrect ? 'bg-emerald-600' : 'bg-rose-600'
                      }`}
                    >
                      {isCorrect ? <Check className="w-6 h-6" /> : <X className="w-6 h-6" />}
                    </div>
                    <div className="min-w-0">
                      <p className="font-black text-base sm:text-lg">
                        {isCorrect
                          ? quiz.combo >= 2
                            ? isEn
                              ? `Correct! Combo x${multiplier}`
                              : `Benar! Combo x${multiplier}`
                            : isEn
                              ? 'Awesome, Correct!'
                              : 'Mantap, Benar!'
                          : quiz.selectedIdx === -1
                            ? isEn
                              ? "Time's Up!"
                              : 'Waktu Habis!'
                            : isEn
                              ? 'Not Quite Right'
                              : 'Kurang Tepat'}
                      </p>
                      <p className="text-xs sm:text-sm font-semibold opacity-85">
                        {isCorrect
                          ? isEn
                            ? `+${Math.round(15 * multiplier) + quiz.timeLeft} XP (includes speed bonus)`
                            : `+${Math.round(15 * multiplier) + quiz.timeLeft} XP (termasuk bonus kecepatan)`
                          : `${isEn ? 'Correct answer' : 'Jawaban benar'}: ${currentQ.options[currentQ.correct]}`}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className={`px-6 py-3 rounded-2xl font-black text-white border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] cursor-pointer shrink-0 ${
                      isCorrect
                        ? 'bg-emerald-600 hover:bg-emerald-500'
                        : 'bg-rose-600 hover:bg-rose-500'
                    }`}
                  >
                    {isEn ? 'NEXT' : 'LANJUT'}
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          /* Quiz Result View */
          <div className="flex-1 max-w-md w-full mx-auto px-4 py-6 flex flex-col items-center justify-center text-center overflow-y-auto">
            <div className="w-20 h-20 rounded-3xl bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] shadow-[4px_4px_0px_#2d2a26] flex items-center justify-center mb-3 -rotate-3">
              <Trophy className="w-10 h-10" />
            </div>

            {quiz.mode === 'path' && (
              <div className="flex items-center justify-center gap-1.5 mb-2">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-7 h-7 ${
                      s <= quiz.earnedStars
                        ? 'text-amber-400 fill-amber-400'
                        : 'text-stone-300 dark:text-stone-700'
                    }`}
                  />
                ))}
              </div>
            )}

            <h2 className="font-handwriting text-4xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
              {isEn ? 'Awesome Job!' : 'Luar Biasa!'}
            </h2>
            <p className="font-note text-base text-stone-600 dark:text-stone-300 mt-1">
              {quiz.topic}
            </p>

            {quiz.unlockedNewLevelTitle && (
              <div className="w-full mt-3 px-4 py-2.5 rounded-2xl bg-emerald-100 dark:bg-emerald-950/70 border-2 border-emerald-500 text-emerald-900 dark:text-emerald-200 font-extrabold text-xs sm:text-sm inline-flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {isEn ? 'Unlocked:' : 'Terbuka:'} {quiz.unlockedNewLevelTitle}
                </span>
              </div>
            )}

            <div className="w-full grid grid-cols-3 gap-2.5 my-5">
              <div className="p-3 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 border-2 border-[#2d2a26] dark:border-indigo-400">
                <p className="text-[10px] font-extrabold uppercase text-indigo-700 dark:text-indigo-300">
                  Total XP
                </p>
                <p className="text-xl font-black text-indigo-800 dark:text-indigo-200 mt-0.5">
                  +{quiz.xpEarned}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-amber-100 dark:bg-amber-950/60 border-2 border-[#2d2a26] dark:border-amber-400">
                <p className="text-[10px] font-extrabold uppercase text-amber-700 dark:text-amber-300">
                  {isEn ? 'Coins' : 'Koin'}
                </p>
                <p className="text-xl font-black text-amber-800 dark:text-amber-200 mt-0.5">
                  +{quiz.coinsEarned}
                </p>
              </div>
              <div className="p-3 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 border-2 border-[#2d2a26] dark:border-emerald-400">
                <p className="text-[10px] font-extrabold uppercase text-emerald-700 dark:text-emerald-300">
                  {isEn ? 'Accuracy' : 'Akurasi'}
                </p>
                <p className="text-xl font-black text-emerald-800 dark:text-emerald-200 mt-0.5">
                  {quiz.accuracy}%
                </p>
              </div>
            </div>

            {quiz.mode === 'path' && quiz.nextLevelId ? (
              <>
                <button
                  type="button"
                  onClick={handleContinueNextLevel}
                  className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-black text-base border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] cursor-pointer"
                >
                  {quiz.nextLevelId === 5 && !progress.chestClaimed
                    ? isEn
                      ? 'OPEN CHAPTER 1 CHEST'
                      : 'BUKA PETI BAB 1'
                    : quiz.autoAdvanceSec !== null
                      ? `${isEn ? 'NEXT LEVEL' : 'LANJUT KE LEVEL'} ${quiz.nextLevelId} (${quiz.autoAdvanceSec}s)`
                      : isEn
                        ? 'CONTINUE'
                        : 'LANJUTKAN'}
                </button>
                <button
                  type="button"
                  onClick={() => setQuiz(null)}
                  className="w-full mt-2.5 py-2.5 rounded-xl font-bold text-sm text-stone-600 dark:text-stone-300 hover:bg-stone-200/70 dark:hover:bg-stone-800 cursor-pointer"
                >
                  {isEn ? 'Back to Learning Path' : 'Kembali ke Jalur Belajar'}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setQuiz(null)}
                className="w-full py-3.5 rounded-2xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-black text-base border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] cursor-pointer"
              >
                {isEn ? 'CONTINUE' : 'LANJUTKAN'}
              </button>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'ClassHub Gamified Learning' : 'ClassHub Belajar Seru'}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-sm flex items-center justify-center p-2.5 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="scrap-card rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-[popIn_0.22s_cubic-bezier(0.175,0.885,0.32,1.275)]"
      >
        <div className="washi-tape washi-tape-pink" />

        {/* Gamified Top Stats Bar */}
        <div className="p-3.5 sm:p-5 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-sky-500 text-white border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] flex items-center justify-center shrink-0 -rotate-3">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-handwriting text-2xl sm:text-3xl font-bold leading-none text-[#2d2a26] dark:text-[#f5f0e6] truncate">
                {isEn ? 'Gamified Learning' : 'Belajar Seru & Kuis'}
              </h2>
              <p className="font-note text-xs text-stone-600 dark:text-stone-400">
                {isEn ? 'XP, Streaks, Live Quiz & Class League' : 'XP, Streak, Live Quiz & Liga Kelas'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs font-extrabold">
            <button
              type="button"
              onClick={() =>
                onNotify(
                  isEn
                    ? `Streak ${progress.streak} Days! Stay active daily to keep the flame alive.`
                    : `Streak ${progress.streak} Hari! Terus aktif tiap hari biar apinya nggak padam.`,
                  'success'
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-[#2d2a26] dark:border-orange-400 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{progress.streak}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onNotify(
                  isEn
                    ? 'Streak Freeze protects your streak if you miss 1 day.'
                    : 'Streak Freeze melindungi streak kamu kalau 1 hari lupa kuis.',
                  'success'
                )
              }
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-[#2d2a26] dark:border-sky-400 cursor-pointer"
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>{progress.freeze}</span>
            </button>
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-200 border border-[#2d2a26] dark:border-amber-400">
              <Coins className="w-3.5 h-3.5" />
              <span>{progress.coins}</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-[#2d2a26] dark:border-indigo-400">
              <Zap className="w-3.5 h-3.5" />
              <span>{progress.xp} XP</span>
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close' : 'Tutup'}
              className="p-1.5 rounded-xl bg-[#f4efe6] dark:bg-[#2a2723] hover:bg-[#fbcfe8] dark:hover:bg-pink-950 text-[#2d2a26] dark:text-[#f5f0e6] border-2 border-[#2d2a26] dark:border-[#e7decb] cursor-pointer ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Sub-tab Bar */}
        <div className="px-3.5 sm:px-5 py-2.5 bg-[#f4efe6] dark:bg-[#171512] border-b-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center gap-2 overflow-x-auto">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold border-2 whitespace-nowrap inline-flex items-center gap-1.5 transition cursor-pointer shrink-0 ${
                  isSelected
                    ? 'bg-[#fde047] text-[#2d2a26] border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26]'
                    : 'bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] border-transparent hover:border-[#2d2a26] dark:hover:border-[#e7decb]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* TAB 1: JALUR BELAJAR */}
          {activeTab === 'path' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-8 space-y-5">
                {/* Unit Banner */}
                <div className="bg-emerald-500 text-white p-5 rounded-2xl border-2 border-[#2d2a26] shadow-[4px_4px_0px_#2d2a26] flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <span className="text-[11px] font-extrabold uppercase tracking-wider bg-white/20 px-2.5 py-0.5 rounded-full">
                      {isEn ? 'Chapter 1 • Math' : 'Bab 1 • Matematika'}
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black mt-1.5">
                      {isEn ? 'Algebra & Basic Logic' : 'Aljabar & Logika Dasar'}
                    </h3>
                    <p className="text-xs sm:text-sm text-white/90 mt-0.5">
                      {isEn
                        ? 'Complete each level to unlock the chapter reward chest!'
                        : 'Selesaikan tiap level untuk membuka peti hadiah bab ini!'}
                    </p>
                    <div className="mt-3 max-w-xs">
                      <div className="flex justify-between text-[11px] font-extrabold text-white/95 mb-1">
                        <span>{isEn ? 'Chapter 1 Progress' : 'Progres Bab 1'}</span>
                        <span>
                          {completedCount} / {totalQuizLevels}{' '}
                          {isEn ? 'Levels Done' : 'Level Selesai'}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-black/25 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#fde047] transition-all duration-500"
                          style={{ width: `${unitPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="hidden sm:flex w-14 h-14 rounded-2xl bg-white/20 items-center justify-center shrink-0">
                    <BookOpen className="w-8 h-8" />
                  </div>
                </div>

                {/* Winding Path Nodes */}
                <div className="py-4 flex flex-col items-center gap-6">
                  {PATH_LEVELS.map((lvl) => {
                    const isCompleted =
                      lvl.type === 'quiz'
                        ? Boolean(progress.completedLevels[lvl.id])
                        : progress.chestClaimed;
                    const isUnlocked = lvl.id <= progress.unlockedLevel;
                    const isCurrent = lvl.id === progress.unlockedLevel && !isCompleted;

                    if (lvl.type === 'chest') {
                      return (
                        <div
                          key={lvl.id}
                          className={`flex flex-col items-center relative ${lvl.offsetClass}`}
                        >
                          {isUnlocked && !progress.chestClaimed && (
                            <div className="mb-2 bg-white dark:bg-[#24211d] text-purple-600 dark:text-purple-300 border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs font-black px-3 py-0.5 rounded-xl animate-bounce">
                              {isEn ? 'OPEN!' : 'BUKA!'}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={openChapterChest}
                            className={`w-24 h-18 rounded-2xl border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center transition active:translate-y-1 ${
                              progress.chestClaimed
                                ? 'bg-[#fde047] text-[#2d2a26] shadow-[0_4px_0_#2d2a26] cursor-pointer'
                                : isUnlocked
                                  ? 'bg-purple-500 text-white shadow-[0_4px_0_#581c87] ring-4 ring-purple-300/60 cursor-pointer'
                                  : 'bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed'
                            }`}
                          >
                            {progress.chestClaimed ? (
                              <Check className="w-8 h-8 stroke-[3]" />
                            ) : (
                              <Gift className="w-8 h-8" />
                            )}
                          </button>
                          <span className="mt-2 text-xs font-extrabold px-3 py-0.5 rounded-full bg-white dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb]">
                            {progress.chestClaimed
                              ? isEn
                                ? 'Chapter 1 Complete!'
                                : 'Bab 1 Selesai!'
                              : lvl.shortTitle}
                          </span>
                        </div>
                      );
                    }

                    const stars = progress.completedLevels[lvl.id] || 0;
                    return (
                      <div
                        key={lvl.id}
                        className={`flex flex-col items-center relative ${lvl.offsetClass}`}
                      >
                        {isCurrent && (
                          <div className="mb-2 bg-white dark:bg-[#24211d] text-emerald-600 dark:text-emerald-400 border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs font-black px-3 py-0.5 rounded-xl animate-bounce">
                            {isEn ? 'START!' : 'MULAI!'}
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => startPathLevel(lvl.id)}
                          className={`rounded-full border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center transition active:translate-y-1 ${
                            isCurrent
                              ? 'w-20 h-20 bg-emerald-500 text-white shadow-[0_5px_0_#15803d] ring-4 ring-emerald-300/60 cursor-pointer'
                              : isCompleted
                                ? 'w-18 h-18 bg-[#fde047] text-[#2d2a26] shadow-[0_4px_0_#b45309] cursor-pointer'
                                : 'w-18 h-18 bg-stone-200 dark:bg-stone-800 text-stone-400 cursor-not-allowed'
                          }`}
                        >
                          {isCurrent ? (
                            <Play className="w-8 h-8 fill-current ml-0.5" />
                          ) : isCompleted ? (
                            stars === 3 ? (
                              <Check className="w-7 h-7 stroke-[3]" />
                            ) : (
                              <Star className="w-7 h-7 fill-current" />
                            )
                          ) : (
                            <Lock className="w-6 h-6" />
                          )}
                        </button>
                        {isCompleted && (
                          <div className="flex items-center gap-0.5 mt-1.5">
                            {[1, 2, 3].map((s) => (
                              <Star
                                key={s}
                                className={`w-3.5 h-3.5 ${
                                  s <= stars
                                    ? 'text-amber-400 fill-amber-400'
                                    : 'text-stone-300 dark:text-stone-600'
                                }`}
                              />
                            ))}
                          </div>
                        )}
                        <span className="mt-1.5 text-xs font-extrabold px-3 py-0.5 rounded-full bg-white dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6]">
                          {lvl.shortTitle}
                        </span>
                      </div>
                    );
                  })}

                  {progress.chestClaimed && (
                    <button
                      type="button"
                      onClick={handleResetPath}
                      className="mt-2 px-4 py-2 rounded-xl text-xs font-extrabold bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#fde047] hover:text-[#2d2a26] transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>
                        {isEn ? 'Replay Chapter 1 from Start' : 'Ulangi Bab 1 dari Awal'}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Daily Quest Side Widget */}
              <div className="lg:col-span-4 sticky-yellow rounded-2xl p-4 space-y-3">
                <p className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>{isEn ? "Today's Quest" : 'Misi Hari Ini'}</span>
                </p>
                <div className="bg-white/90 dark:bg-[#1e1c19]/90 p-3.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
                    <span>{isEn ? 'Earn 50 XP' : 'Kumpulkan 50 XP'}</span>
                    <span>
                      {Math.min(progress.dailyXp, progress.dailyTarget)} / {progress.dailyTarget} XP
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden border border-[#2d2a26]">
                    <div
                      className="h-full bg-[#fde047] rounded-full transition-all duration-500"
                      style={{ width: `${dailyPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: LIVE QUIZ */}
          {activeTab === 'live' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-purple-600 to-indigo-700 text-white p-5 sm:p-7 rounded-2xl border-2 border-[#2d2a26] shadow-[4px_4px_0px_#2d2a26] relative overflow-hidden">
                <div className="relative z-10 max-w-md">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider bg-white/20 px-3 py-1 rounded-full">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>Live Battle</span>
                  </span>
                  <h3 className="text-2xl sm:text-3xl font-black mt-2.5">
                    {isEn ? 'Join Class Quiz!' : 'Gabung Kuis Kelas!'}
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-100 mt-1">
                    {isEn
                      ? 'Enter the 6-digit code from your teacher or class president to play together.'
                      : 'Masukkan kode 6 digit dari guru atau ketua kelas untuk main bareng.'}
                  </p>
                  <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                    <input
                      type="text"
                      maxLength={6}
                      value={roomCode}
                      onChange={(e) => setRoomCode(e.target.value)}
                      placeholder="482910"
                      className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 font-black tracking-[0.2em] text-center text-base border-2 border-[#2d2a26]"
                    />
                    <button
                      type="button"
                      onClick={handleJoinLiveRoom}
                      className="px-5 py-3 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-black text-sm border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] cursor-pointer whitespace-nowrap"
                    >
                      {isEn ? 'JOIN ROOM' : 'MASUK ROOM'}
                    </button>
                  </div>
                </div>
                <Rocket className="w-32 h-32 text-white/10 absolute -right-4 -bottom-4 rotate-12 pointer-events-none" />
              </div>

              <div>
                <h4 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mb-3">
                  {isEn ? 'Quick Practice (Solo)' : 'Latihan Cepat (Solo)'}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-extrabold uppercase text-sky-600 dark:text-sky-400">
                        {isEn ? '5 Questions • Quick' : '5 Soal • Kilat'}
                      </span>
                      <h5 className="font-black text-base mt-0.5 text-[#2d2a26] dark:text-[#f5f0e6]">
                        {isEn ? 'Daily Mixed Quiz' : 'Kuis Harian Campuran'}
                      </h5>
                      <p className="font-note text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                        {isEn ? 'Bonus XP & keep your streak' : 'Bonus +50 XP & nyalakan Streak'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        startQuiz(
                          'live',
                          isEn ? 'Daily Mixed Quiz' : 'Kuis Harian Campuran',
                          LIVE_SAMPLE_QUESTIONS
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] cursor-pointer shrink-0"
                    >
                      {isEn ? 'Play' : 'Main'}
                    </button>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#fffdf9] dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-extrabold uppercase text-purple-600 dark:text-purple-400">
                        {isEn ? 'Science • Grade XI' : 'Sains • Kelas XI'}
                      </span>
                      <h5 className="font-black text-base mt-0.5 text-[#2d2a26] dark:text-[#f5f0e6]">
                        {isEn ? 'Basic Physics' : 'Fisika Dasar'}
                      </h5>
                      <p className="font-note text-xs text-stone-600 dark:text-stone-400 mt-0.5">
                        {isEn ? 'Includes Combo x2 multiplier!' : 'Ada pengali Combo x2!'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        startQuiz(
                          'live',
                          isEn ? 'Basic Physics' : 'Fisika Dasar',
                          PHYSICS_QUESTIONS
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-purple-500 hover:bg-purple-400 text-white font-bold text-sm border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] cursor-pointer shrink-0"
                    >
                      {isEn ? 'Play' : 'Main'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LIGA MINGGUAN */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="sticky-yellow rounded-2xl p-5 text-center">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-white dark:bg-[#1e1c19] border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center text-amber-500 mb-2">
                  <Crown className="w-8 h-8" />
                </div>
                <h3 className="font-handwriting text-3xl font-bold">
                  {isEn ? 'Gold League — XI IPA 1' : 'Liga Emas — Kelas XI IPA 1'}
                </h3>
                <p className="font-note text-sm opacity-90">
                  {isEn
                    ? 'Resets every Monday 00:00 WIB • Top 3 advance to Diamond League'
                    : 'Reset setiap Senin jam 00:00 WIB • 3 teratas naik ke Liga Berlian'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#2d2a26] dark:border-[#e7decb] overflow-hidden divide-y-2 divide-dashed divide-stone-200 dark:divide-stone-700 bg-white dark:bg-[#24211d]">
                {leaderboard.map((entry, idx) => (
                  <div
                    key={`${entry.name}-${idx}`}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 ${
                      entry.isMe ? 'bg-[#bae6fd]/45 dark:bg-sky-950/50' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-7 flex items-center justify-center shrink-0">
                        {idx < 3 ? (
                          <Medal
                            className={`w-6 h-6 ${
                              idx === 0
                                ? 'text-amber-500'
                                : idx === 1
                                  ? 'text-slate-400'
                                  : 'text-amber-700'
                            }`}
                          />
                        ) : (
                          <span className="font-black text-sm text-stone-500">{idx + 1}</span>
                        )}
                      </div>
                      <div
                        className={`w-9 h-9 rounded-full border-2 border-[#2d2a26] flex items-center justify-center font-black text-white shrink-0 ${
                          entry.isMe ? 'bg-sky-500' : 'bg-indigo-500'
                        }`}
                      >
                        {entry.avatar}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-sm truncate text-[#2d2a26] dark:text-[#f5f0e6]">
                          {entry.name}
                        </p>
                        <p className="text-xs font-bold text-orange-600 dark:text-orange-400 inline-flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5" />
                          <span>
                            {entry.streak} {isEn ? 'day streak' : 'hari streak'}
                          </span>
                        </p>
                      </div>
                    </div>
                    <span className="font-black text-sm whitespace-nowrap px-2.5 py-1 rounded-lg bg-[#f4efe6] dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6]">
                      {entry.xp} XP
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: TOKO ITEM */}
          {activeTab === 'shop' && (
            <div className="space-y-4">
              <h3 className="font-handwriting text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
                {isEn ? 'Power-Up Shop' : 'Toko Power-Ups'}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#bae6fd] text-sky-700 border-2 border-[#2d2a26] flex items-center justify-center shrink-0">
                      <Snowflake className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-lg text-[#2d2a26] dark:text-[#f5f0e6]">
                        Streak Freeze
                      </h4>
                      <p className="font-note text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                        {isEn
                          ? 'Automatically protects your streak if you miss 1 day of quizzes.'
                          : 'Melindungi streak kamu otomatis jika 1 hari lupa mengerjakan kuis.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleBuyStreakFreeze}
                    className="w-full py-2.5 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-black text-sm border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Coins className="w-4 h-4" />
                    <span>{isEn ? 'Buy (100 Coins)' : 'Beli (100 Koin)'}</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-[#fffdf9] dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] opacity-80 flex flex-col justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-2xl bg-[#ddd6fe] text-purple-700 border-2 border-[#2d2a26] flex items-center justify-center shrink-0">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-lg text-[#2d2a26] dark:text-[#f5f0e6]">
                        Booster XP x2
                      </h4>
                      <p className="font-note text-xs sm:text-sm text-stone-600 dark:text-stone-400 mt-0.5">
                        {isEn
                          ? 'Double all XP earned for 15 minutes of quiz play.'
                          : 'Gandakan seluruh XP yang kamu dapat selama 15 menit bermain kuis.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNotify(
                        isEn ? 'Coming in the next update!' : 'Segera hadir di update berikutnya!',
                        'success'
                      )
                    }
                    className="w-full py-2.5 rounded-xl bg-stone-200 dark:bg-stone-800 text-stone-500 font-bold text-sm border-2 border-stone-400 cursor-not-allowed"
                  >
                    {isEn ? 'Coming Soon' : 'Segera Hadir'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
