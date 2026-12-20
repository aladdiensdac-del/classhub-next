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
  StudentProfileMetaInput,
  StudentProgressProfile,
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
  updateStudentProfileMetaUseCase,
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

function createDefaultProfile(studentId: string, name: string): StudentProgressProfile {
  return {
    studentId,
    name,
    xp: 0,
    quizProgress: {
      ...INITIAL_QUIZ_PROGRESS,
      readStudyCardDates: {},
    },
  };
}

function getProfileForUser(
  profiles: Record<string, StudentProgressProfile>,
  user: AuthUser | null
): StudentProgressProfile {
  if (!user) return createDefaultProfile('', '');
  const existing = profiles[user.id];
  if (!existing) return createDefaultProfile(user.id, user.name);
  return {
    ...existing,
    name: user.name,
    xp: typeof existing.xp === 'number' && Number.isFinite(existing.xp) ? existing.xp : 0,
    quizProgress: {
      ...INITIAL_QUIZ_PROGRESS,
      ...existing.quizProgress,
      readStudyCardDates:
        existing.quizProgress?.readStudyCardDates &&
        typeof existing.quizProgress.readStudyCardDates === 'object'
          ? existing.quizProgress.readStudyCardDates
          : {},
    },
  };
}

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
      studentProfiles:
        saved.studentProfiles && typeof saved.studentProfiles === 'object'
          ? saved.studentProfiles
          : {},
    };
  });
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [currentDay, setCurrentDay] = useState<DayName>('Senin');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const role = user?.role ?? 'siswa';
  const activeProfile = useMemo(
    () => getProfileForUser(state.studentProfiles, user),
    [state.studentProfiles, user]
  );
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
    (rawInput: string): boolean => {
      const result = loginUseCase(rawInput, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextUser = result.data;
      setUser(nextUser);
      setState((prev) => {
        const existing = prev.studentProfiles[nextUser.id];
        if (existing) {
          return {
            ...prev,
            studentProfiles: {
              ...prev.studentProfiles,
              [nextUser.id]: { ...existing, name: nextUser.name },
            },
          };
        }
        return {
          ...prev,
          studentProfiles: {
            ...prev.studentProfiles,
            [nextUser.id]: createDefaultProfile(nextUser.id, nextUser.name),
          },
        };
      });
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

  const updateStudentProfileMeta = useCallback(
    (id: number, input: StudentProfileMetaInput): boolean => {
      const result = updateStudentProfileMetaUseCase(
        state.students,
        id,
        input,
        user?.id ?? '',
        role,
        locale
      );
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextStudents = result.data;
      setState((prev) => ({ ...prev, students: nextStudents }));
      showToast(result.message);
      return true;
    },
    [state.students, user?.id, role, locale, showToast]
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
      if (!user) return false;
      const result = submitMoodCheckInUseCase(state.moodCheckIns, date, mood, user.id, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const { checkIns, xpAwarded } = result.data;
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          moodCheckIns: checkIns,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              xp: prof.xp + xpAwarded,
              quizProgress: {
                ...prof.quizProgress,
                weeklyXp: prof.quizProgress.weeklyXp + xpAwarded,
              },
            },
          },
        };
      });
      showToast(result.message);
      return true;
    },
    [state.moodCheckIns, user, locale, showToast]
  );

  const addShoutout = useCallback(
    (input: ShoutoutInput): boolean => {
      if (!user) return false;
      const result = addShoutoutUseCase(state.shoutouts, input, user.name, user.id, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const { shoutouts, xpAwarded } = result.data;
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          shoutouts,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              xp: prof.xp + xpAwarded,
              quizProgress: {
                ...prof.quizProgress,
                weeklyXp: prof.quizProgress.weeklyXp + xpAwarded,
              },
            },
          },
        };
      });
      showToast(result.message);
      return true;
    },
    [state.shoutouts, user, locale, showToast]
  );

  const deleteShoutout = useCallback(
    (id: number) => {
      const userId = user?.id ?? '';
      const result = deleteShoutoutUseCase(state.shoutouts, id, userId, role, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextShoutouts = result.data;
      setState((prev) => ({ ...prev, shoutouts: nextShoutouts }));
      showToast(result.message);
    },
    [state.shoutouts, user?.id, role, locale, showToast]
  );

  const loseQuizHeart = useCallback(
    (todayYmd: string, nowMs: number) => {
      if (!user) return;
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              quizProgress: loseHeartUseCase(prof.quizProgress, todayYmd, nowMs),
            },
          },
        };
      });
    },
    [user]
  );

  const completeStudyCard = useCallback(
    (cardId: string, todayYmd: string, nowMs: number) => {
      if (!user) return;
      const result = completeStudyCardUseCase(
        activeProfile.quizProgress,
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
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              xp: prof.xp + xpAwarded,
              quizProgress: progress,
            },
          },
        };
      });
      showToast(result.message);
    },
    [activeProfile.quizProgress, user, locale, showToast]
  );

  const completeQuizPack = useCallback(
    (sessionXp: number, todayYmd: string) => {
      if (!user) return { dailyGoalAchieved: false, totalXpAwarded: sessionXp };
      const result = completeQuizPackUseCase(
        activeProfile.quizProgress,
        sessionXp,
        todayYmd,
        locale
      );
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return { dailyGoalAchieved: false, totalXpAwarded: sessionXp };
      }
      const { progress, totalXpAwarded, dailyGoalAchieved } = result.data;
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              xp: prof.xp + totalXpAwarded,
              quizProgress: progress,
            },
          },
        };
      });
      showToast(result.message);
      return { dailyGoalAchieved, totalXpAwarded };
    },
    [activeProfile.quizProgress, user, locale, showToast]
  );

  const buyStreakFreeze = useCallback(() => {
    if (!user) return false;
    const result = buyStreakFreezeUseCase(activeProfile.quizProgress, activeProfile.xp, locale);
    if (!result.ok || !result.data) {
      showToast(result.message, 'error');
      return false;
    }
    const { progress, xpSpent } = result.data;
    setState((prev) => {
      const prof = getProfileForUser(prev.studentProfiles, user);
      return {
        ...prev,
        studentProfiles: {
          ...prev.studentProfiles,
          [user.id]: {
            ...prof,
            xp: Math.max(0, prof.xp - xpSpent),
            quizProgress: progress,
          },
        },
      };
    });
    showToast(result.message);
    return true;
  }, [activeProfile.quizProgress, activeProfile.xp, user, locale, showToast]);

  const promoteLeague = useCallback(
    (currentRank: number) => {
      if (!user) return false;
      const result = promoteLeagueUseCase(activeProfile.quizProgress, currentRank, locale);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextProgress = result.data;
      setState((prev) => {
        const prof = getProfileForUser(prev.studentProfiles, user);
        return {
          ...prev,
          studentProfiles: {
            ...prev.studentProfiles,
            [user.id]: {
              ...prof,
              quizProgress: nextProgress,
            },
          },
        };
      });
      showToast(result.message);
      return true;
    },
    [activeProfile.quizProgress, user, locale, showToast]
  );

  return {
    state,
    user,
    activeProfile,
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
    updateStudentProfileMeta,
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
