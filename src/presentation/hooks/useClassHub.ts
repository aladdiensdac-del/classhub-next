'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AuthUser,
  ClassHubState,
  CountdownInput,
  DayName,
  Locale,
  MoodType,
  RolePermissions,
  ScheduleItem,
  ShoutoutInput,
  StudentInput,
  TabId,
  TransactionType,
} from '@/domain/entities/classHub';
import { getRolePermissions } from '@/domain/services/formatters';
import { getDayLabel, getRoleLabel, TRANSLATIONS } from '@/domain/services/i18n';
import {
  addCountdownEventUseCase,
  addParticipantsUseCase,
  addPiketMemberUseCase,
  addScheduleItemUseCase,
  addShoutoutUseCase,
  addStudentUseCase,
  addTaskUseCase,
  addTransactionUseCase,
  deleteCountdownEventUseCase,
  deletePiketMemberUseCase,
  deleteScheduleItemUseCase,
  deleteShoutoutUseCase,
  deleteStudentUseCase,
  deleteTaskUseCase,
  deleteTransactionUseCase,
  loginUseCase,
  removeParticipantUseCase,
  spinGroupsUseCase,
  spinIndividualUseCase,
  submitMoodCheckInUseCase,
  togglePiketUseCase,
  toggleTaskUseCase,
  updateKasTargetUseCase,
  updatePiketMemberUseCase,
  updateScheduleItemUseCase,
  updateStudentUseCase,
} from '@/application/usecases/classHubUseCases';
import {
  buyStreakFreezeUseCase,
  completeQuizPackUseCase,
  completeStudyCardUseCase,
  loseHeartUseCase,
  promoteLeagueUseCase,
} from '@/application/usecases/quizUseCases';
import {
  INITIAL_CLASSHUB_STATE,
  INITIAL_COUNTDOWN_EVENTS,
  INITIAL_KAS_TARGET,
  INITIAL_QUIZ_PROGRESS,
  INITIAL_SHOUTOUTS,
  INITIAL_STUDENTS,
} from '@/infrastructure/data/seedData';
import { LocalStorageClassHubRepository } from '@/infrastructure/repositories/localStorageClassHubRepository';

const repository = new LocalStorageClassHubRepository();

export interface ToastState {
  message: string;
  variant: 'success' | 'error';
}

export function useClassHub(locale: Locale) {
  const [state, setState] = useState<ClassHubState>(() => {
    const saved = repository.loadState();
    if (!saved) return INITIAL_CLASSHUB_STATE;
    return {
      ...INITIAL_CLASSHUB_STATE,
      ...saved,
      students: Array.isArray(saved.students) ? saved.students : INITIAL_STUDENTS,
      kasTarget:
        typeof saved.kasTarget === 'number' && saved.kasTarget >= 10000
          ? saved.kasTarget
          : INITIAL_KAS_TARGET,
      countdownEvents: Array.isArray(saved.countdownEvents)
        ? saved.countdownEvents
        : INITIAL_COUNTDOWN_EVENTS,
      xp: typeof saved.xp === 'number' && Number.isFinite(saved.xp) ? saved.xp : 0,
      moodCheckIns: Array.isArray(saved.moodCheckIns) ? saved.moodCheckIns : [],
      shoutouts: Array.isArray(saved.shoutouts) ? saved.shoutouts : INITIAL_SHOUTOUTS,
      quizProgress: saved.quizProgress
        ? {
            ...INITIAL_QUIZ_PROGRESS,
            ...saved.quizProgress,
            readStudyCardDates:
              saved.quizProgress.readStudyCardDates &&
              typeof saved.quizProgress.readStudyCardDates === 'object'
                ? saved.quizProgress.readStudyCardDates
                : {},
          }
        : INITIAL_QUIZ_PROGRESS,
    };
  });
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [currentDay, setCurrentDay] = useState<DayName>('Senin');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const role = user?.role ?? 'siswa';
  const permissions: RolePermissions = useMemo(
    () => ({
      ...getRolePermissions(role),
      roleLabel: getRoleLabel(role, locale),
    }),
    [role, locale]
  );

  const showToast = useCallback((message: string, variant: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, variant });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 2600);
  }, []);

  useEffect(() => {
    repository.saveState(state);
  }, [state]);

  const login = useCallback(
    (email: string): boolean => {
      const result = loginUseCase(email, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      setUser(result.data);
      showToast(result.message, 'success');
      return true;
    },
    [locale, showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    setActiveTab('beranda');
    showToast(TRANSLATIONS[locale].toast.loggedOut, 'success');
  }, [locale, showToast]);

  const changeDay = useCallback(
    (day: DayName) => {
      setCurrentDay(day);
      showToast(TRANSLATIONS[locale].toast.openingDay(getDayLabel(day, locale)));
    },
    [locale, showToast]
  );

  const togglePiket = useCallback(
    (index: number) => {
      const result = togglePiketUseCase(state.schedule, currentDay, index, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
    },
    [state.schedule, currentDay, role, locale, showToast]
  );

  const addPiketMember = useCallback(
    (name: string): boolean => {
      const result = addPiketMemberUseCase(state.schedule, currentDay, name, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, currentDay, role, locale, showToast]
  );

  const updatePiketMember = useCallback(
    (index: number, name: string): boolean => {
      const result = updatePiketMemberUseCase(
        state.schedule,
        currentDay,
        index,
        name,
        role,
        locale
      );
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, currentDay, role, locale, showToast]
  );

  const deletePiketMember = useCallback(
    (index: number) => {
      const result = deletePiketMemberUseCase(state.schedule, currentDay, index, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
    },
    [state.schedule, currentDay, role, locale, showToast]
  );

  const addScheduleItem = useCallback(
    (day: DayName, item: ScheduleItem): boolean => {
      const result = addScheduleItemUseCase(state.schedule, day, item, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, role, locale, showToast]
  );

  const updateScheduleItem = useCallback(
    (day: DayName, index: number, item: ScheduleItem): boolean => {
      const result = updateScheduleItemUseCase(state.schedule, day, index, item, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, role, locale, showToast]
  );

  const deleteScheduleItem = useCallback(
    (day: DayName, index: number) => {
      const result = deleteScheduleItemUseCase(state.schedule, day, index, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
    },
    [state.schedule, role, locale, showToast]
  );

  const addTask = useCallback(
    (subject: string, desc: string, deadline: string): boolean => {
      const result = addTaskUseCase(state.tasks, subject, desc, deadline, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
      showToast(result.message);
      return true;
    },
    [state.tasks, role, locale, showToast]
  );

  const toggleTask = useCallback(
    (id: number) => {
      const result = toggleTaskUseCase(state.tasks, id, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
    },
    [state.tasks, role, locale, showToast]
  );

  const deleteTask = useCallback(
    (id: number) => {
      const result = deleteTaskUseCase(state.tasks, id, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
      showToast(result.message);
    },
    [state.tasks, role, locale, showToast]
  );

  const addTransaction = useCallback(
    (type: TransactionType, title: string, amount: number): boolean => {
      const result = addTransactionUseCase(state.transactions, type, title, amount, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextTransactions = result.data;
      setState((prev) => ({ ...prev, transactions: nextTransactions }));
      showToast(result.message);
      return true;
    },
    [state.transactions, role, locale, showToast]
  );

  const deleteTransaction = useCallback(
    (id: number) => {
      const result = deleteTransactionUseCase(state.transactions, id, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTransactions = result.data;
      setState((prev) => ({ ...prev, transactions: nextTransactions }));
      showToast(result.message);
    },
    [state.transactions, role, locale, showToast]
  );

  const updateKasTarget = useCallback(
    (target: number): boolean => {
      const result = updateKasTargetUseCase(target, role, locale);
      if (!result.ok || result.data === undefined) {
        showToast(result.message, 'error');
        return false;
      }
      const nextTarget = result.data;
      setState((prev) => ({ ...prev, kasTarget: nextTarget }));
      showToast(result.message);
      return true;
    },
    [role, locale, showToast]
  );

  const addParticipants = useCallback(
    (rawInput: string): boolean => {
      const result = addParticipantsUseCase(state.participants, rawInput, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextParticipants = result.data;
      setState((prev) => ({
        ...prev,
        participants: nextParticipants,
        generatedGroups: [],
      }));
      showToast(result.message);
      return true;
    },
    [state.participants, role, locale, showToast]
  );

  const removeParticipant = useCallback(
    (index: number) => {
      const result = removeParticipantUseCase(state.participants, index, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextParticipants = result.data;
      setState((prev) => {
        const nextGroupCount =
          nextParticipants.length >= 2
            ? Math.min(prev.groupCount, nextParticipants.length)
            : 2;
        return {
          ...prev,
          participants: nextParticipants,
          groupCount: nextGroupCount,
          generatedGroups: [],
        };
      });
    },
    [state.participants, role, locale, showToast]
  );

  const clearParticipants = useCallback(() => {
    const t = TRANSLATIONS[locale].toast;
    if (!permissions.canEditAll) {
      showToast(t.denyParticipantsClear, 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      participants: [],
      generatedGroups: [],
    }));
    showToast(t.participantsCleared);
  }, [permissions.canEditAll, locale, showToast]);

  const setGroupCount = useCallback(
    (count: number) => {
      if (!permissions.canEditAll) {
        showToast(TRANSLATIONS[locale].toast.denyGroupCount, 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        groupCount: Math.max(2, count),
      }));
    },
    [permissions.canEditAll, locale, showToast]
  );

  const spinGroups = useCallback((): boolean => {
    const result = spinGroupsUseCase(state.participants, state.groupCount, role, locale);
    if (!result.ok || !result.data) {
      showToast(result.message, 'error');
      return false;
    }
    const nextGroups = result.data;
    setState((prev) => ({
      ...prev,
      generatedGroups: nextGroups,
    }));
    showToast(result.message);
    return true;
  }, [state.participants, state.groupCount, role, locale, showToast]);

  const resetGroups = useCallback(() => {
    const t = TRANSLATIONS[locale].toast;
    if (!permissions.canEditAll) {
      showToast(t.denySpinReset, 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      generatedGroups: [],
      selectedIndividual: null,
    }));
    showToast(t.spinReset);
  }, [permissions.canEditAll, locale, showToast]);

  const prepareIndividualSpin = useCallback(() => {
    const result = spinIndividualUseCase(state.participants, role, locale);
    if (!result.ok || !result.data) {
      showToast(result.message, 'error');
      return null;
    }
    return result.data;
  }, [state.participants, role, locale, showToast]);

  const completeIndividualSpin = useCallback(
    (winner: string, removeWinner: boolean) => {
      setState((prev) => ({
        ...prev,
        selectedIndividual: winner,
        participants: removeWinner
          ? prev.participants.filter((name) => name !== winner)
          : prev.participants,
      }));
      showToast(TRANSLATIONS[locale].toast.selectedWinner(winner));
    },
    [locale, showToast]
  );

  const addStudent = useCallback(
    (input: StudentInput): boolean => {
      const result = addStudentUseCase(state.students, input, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextStudents = result.data;
      setState((prev) => ({ ...prev, students: nextStudents }));
      showToast(result.message);
      return true;
    },
    [state.students, role, locale, showToast]
  );

  const updateStudent = useCallback(
    (id: number, input: StudentInput): boolean => {
      const result = updateStudentUseCase(state.students, id, input, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextStudents = result.data;
      setState((prev) => ({ ...prev, students: nextStudents }));
      showToast(result.message);
      return true;
    },
    [state.students, role, locale, showToast]
  );

  const deleteStudent = useCallback(
    (id: number) => {
      const result = deleteStudentUseCase(state.students, id, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextStudents = result.data;
      setState((prev) => ({ ...prev, students: nextStudents }));
      showToast(result.message);
    },
    [state.students, role, locale, showToast]
  );

  const addCountdownEvent = useCallback(
    (input: CountdownInput): boolean => {
      const result = addCountdownEventUseCase(state.countdownEvents, input, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextEvents = result.data;
      setState((prev) => ({ ...prev, countdownEvents: nextEvents }));
      showToast(result.message);
      return true;
    },
    [state.countdownEvents, role, locale, showToast]
  );

  const deleteCountdownEvent = useCallback(
    (id: number) => {
      const result = deleteCountdownEventUseCase(state.countdownEvents, id, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextEvents = result.data;
      setState((prev) => ({ ...prev, countdownEvents: nextEvents }));
      showToast(result.message);
    },
    [state.countdownEvents, role, locale, showToast]
  );

  const submitMoodCheckIn = useCallback(
    (date: string, mood: MoodType): boolean => {
      const email = user?.email ?? '';
      const result = submitMoodCheckInUseCase(state.moodCheckIns, date, mood, email, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const { checkIns, xpAwarded } = result.data;
      setState((prev) => ({
        ...prev,
        moodCheckIns: checkIns,
        xp: prev.xp + xpAwarded,
        quizProgress: {
          ...prev.quizProgress,
          weeklyXp: prev.quizProgress.weeklyXp + xpAwarded,
        },
      }));
      showToast(result.message);
      return true;
    },
    [state.moodCheckIns, user?.email, locale, showToast]
  );

  const addShoutout = useCallback(
    (input: ShoutoutInput): boolean => {
      const email = user?.email ?? '';
      const fromName = permissions.roleLabel;
      const result = addShoutoutUseCase(state.shoutouts, input, fromName, email, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const { shoutouts, xpAwarded } = result.data;
      setState((prev) => ({
        ...prev,
        shoutouts,
        xp: prev.xp + xpAwarded,
        quizProgress: {
          ...prev.quizProgress,
          weeklyXp: prev.quizProgress.weeklyXp + xpAwarded,
        },
      }));
      showToast(result.message);
      return true;
    },
    [state.shoutouts, user?.email, permissions.roleLabel, locale, showToast]
  );

  const deleteShoutout = useCallback(
    (id: number) => {
      const email = user?.email ?? '';
      const result = deleteShoutoutUseCase(state.shoutouts, id, email, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextShoutouts = result.data;
      setState((prev) => ({ ...prev, shoutouts: nextShoutouts }));
      showToast(result.message);
    },
    [state.shoutouts, user?.email, role, locale, showToast]
  );

  const loseQuizHeart = useCallback((todayYmd: string, nowMs: number) => {
    setState((prev) => ({
      ...prev,
      quizProgress: loseHeartUseCase(prev.quizProgress, todayYmd, nowMs),
    }));
  }, []);

  const completeStudyCard = useCallback(
    (cardId: string, todayYmd: string, nowMs: number) => {
      const result = completeStudyCardUseCase(
        state.quizProgress,
        cardId,
        todayYmd,
        nowMs,
        locale
      );
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const { progress, xpAwarded } = result.data;
      setState((prev) => ({
        ...prev,
        xp: prev.xp + xpAwarded,
        quizProgress: progress,
      }));
      showToast(result.message);
    },
    [state.quizProgress, locale, showToast]
  );

  const completeQuizPack = useCallback(
    (sessionXp: number, todayYmd: string) => {
      const result = completeQuizPackUseCase(state.quizProgress, sessionXp, todayYmd, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return { dailyGoalAchieved: false, totalXpAwarded: sessionXp };
      }
      const { progress, totalXpAwarded, dailyGoalAchieved } = result.data;
      setState((prev) => ({
        ...prev,
        xp: prev.xp + totalXpAwarded,
        quizProgress: progress,
      }));
      showToast(result.message);
      return { dailyGoalAchieved, totalXpAwarded };
    },
    [state.quizProgress, locale, showToast]
  );

  const buyStreakFreeze = useCallback(() => {
    const result = buyStreakFreezeUseCase(state.quizProgress, state.xp, locale);
    if (!result.ok || !result.data) {
      showToast(result.message, 'error');
      return false;
    }
    const { progress, xpSpent } = result.data;
    setState((prev) => ({
      ...prev,
      xp: Math.max(0, prev.xp - xpSpent),
      quizProgress: progress,
    }));
    showToast(result.message);
    return true;
  }, [state.quizProgress, state.xp, locale, showToast]);

  const promoteLeague = useCallback(
    (currentRank: number) => {
      const result = promoteLeagueUseCase(state.quizProgress, currentRank, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextProgress = result.data;
      setState((prev) => ({
        ...prev,
        quizProgress: nextProgress,
      }));
      showToast(result.message);
      return true;
    },
    [state.quizProgress, locale, showToast]
  );

  return {
    state,
    user,
    permissions,
    activeTab,
    setActiveTab,
    currentDay,
    changeDay,
    toast,
    showToast,
    login,
    logout,
    togglePiket,
    addPiketMember,
    updatePiketMember,
    deletePiketMember,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    addTask,
    toggleTask,
    deleteTask,
    addTransaction,
    deleteTransaction,
    updateKasTarget,
    addParticipants,
    removeParticipant,
    clearParticipants,
    setGroupCount,
    spinGroups,
    resetGroups,
    prepareIndividualSpin,
    completeIndividualSpin,
    addStudent,
    updateStudent,
    deleteStudent,
    addCountdownEvent,
    deleteCountdownEvent,
    submitMoodCheckIn,
    addShoutout,
    deleteShoutout,
    loseQuizHeart,
    completeStudyCard,
    completeQuizPack,
    buyStreakFreeze,
    promoteLeague,
  };
}
