'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AuthUser,
  ClassHubState,
  DayName,
  RolePermissions,
  ScheduleItem,
  TabId,
  TransactionType,
} from '@/domain/entities/classHub';
import { getRolePermissions } from '@/domain/services/formatters';
import {
  addParticipantsUseCase,
  addScheduleItemUseCase,
  addTaskUseCase,
  addTransactionUseCase,
  deleteScheduleItemUseCase,
  deleteTaskUseCase,
  deleteTransactionUseCase,
  loginUseCase,
  removeParticipantUseCase,
  spinGroupsUseCase,
  spinIndividualUseCase,
  togglePiketUseCase,
  toggleTaskUseCase,
  updateScheduleItemUseCase,
} from '@/application/usecases/classHubUseCases';
import { INITIAL_CLASSHUB_STATE } from '@/infrastructure/data/seedData';
import { LocalStorageClassHubRepository } from '@/infrastructure/repositories/localStorageClassHubRepository';

const repository = new LocalStorageClassHubRepository();

export interface ToastState {
  message: string;
  variant: 'success' | 'error';
}

export function useClassHub() {
  const [state, setState] = useState<ClassHubState>(
    () => repository.loadState() ?? INITIAL_CLASSHUB_STATE
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>('beranda');
  const [currentDay, setCurrentDay] = useState<DayName>('Senin');
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const role = user?.role ?? 'siswa';
  const permissions: RolePermissions = useMemo(() => getRolePermissions(role), [role]);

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
      const result = loginUseCase(email);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      setUser(result.data);
      showToast(result.message, 'success');
      return true;
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const changeDay = useCallback(
    (day: DayName) => {
      setCurrentDay(day);
      showToast(`Membuka jadwal hari ${day}`);
    },
    [showToast]
  );

  const togglePiket = useCallback(
    (index: number) => {
      const result = togglePiketUseCase(state.schedule, currentDay, index, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
    },
    [state.schedule, currentDay, role, showToast]
  );

  const addScheduleItem = useCallback(
    (day: DayName, item: ScheduleItem): boolean => {
      const result = addScheduleItemUseCase(state.schedule, day, item, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, role, showToast]
  );

  const updateScheduleItem = useCallback(
    (day: DayName, index: number, item: ScheduleItem): boolean => {
      const result = updateScheduleItemUseCase(state.schedule, day, index, item, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
      return true;
    },
    [state.schedule, role, showToast]
  );

  const deleteScheduleItem = useCallback(
    (day: DayName, index: number) => {
      const result = deleteScheduleItemUseCase(state.schedule, day, index, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextSchedule = result.data;
      setState((prev) => ({ ...prev, schedule: nextSchedule }));
      showToast(result.message);
    },
    [state.schedule, role, showToast]
  );

  const addTask = useCallback(
    (subject: string, desc: string, deadline: string): boolean => {
      const result = addTaskUseCase(state.tasks, subject, desc, deadline, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
      showToast(result.message);
      return true;
    },
    [state.tasks, role, showToast]
  );

  const toggleTask = useCallback(
    (id: number) => {
      const result = toggleTaskUseCase(state.tasks, id, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
    },
    [state.tasks, role, showToast]
  );

  const deleteTask = useCallback(
    (id: number) => {
      const result = deleteTaskUseCase(state.tasks, id, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTasks = result.data;
      setState((prev) => ({ ...prev, tasks: nextTasks }));
      showToast(result.message);
    },
    [state.tasks, role, showToast]
  );

  const addTransaction = useCallback(
    (type: TransactionType, title: string, amount: number): boolean => {
      const result = addTransactionUseCase(state.transactions, type, title, amount, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return false;
      }
      const nextTransactions = result.data;
      setState((prev) => ({ ...prev, transactions: nextTransactions }));
      showToast(result.message);
      return true;
    },
    [state.transactions, role, showToast]
  );

  const deleteTransaction = useCallback(
    (id: number) => {
      const result = deleteTransactionUseCase(state.transactions, id, role);
      if (!result.ok || !result.data) {
        showToast(result.message, 'error');
        return;
      }
      const nextTransactions = result.data;
      setState((prev) => ({ ...prev, transactions: nextTransactions }));
      showToast(result.message);
    },
    [state.transactions, role, showToast]
  );

  const addParticipants = useCallback(
    (rawInput: string): boolean => {
      const result = addParticipantsUseCase(state.participants, rawInput, role);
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
    [state.participants, role, showToast]
  );

  const removeParticipant = useCallback(
    (index: number) => {
      const result = removeParticipantUseCase(state.participants, index, role);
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
    [state.participants, role, showToast]
  );

  const clearParticipants = useCallback(() => {
    if (!permissions.canEditAll) {
      showToast('Akses ditolak: Hanya Ketua Kelas yang dapat mengosongkan peserta', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      participants: [],
      generatedGroups: [],
    }));
    showToast('Daftar peserta dikosongkan');
  }, [permissions.canEditAll, showToast]);

  const setGroupCount = useCallback(
    (count: number) => {
      if (!permissions.canEditAll) {
        showToast('Akses ditolak: Hanya Ketua Kelas yang dapat mengubah jumlah kelompok', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        groupCount: Math.max(2, count),
      }));
    },
    [permissions.canEditAll, showToast]
  );

  const spinGroups = useCallback((): boolean => {
    const result = spinGroupsUseCase(state.participants, state.groupCount, role);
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
  }, [state.participants, state.groupCount, role, showToast]);

  const resetGroups = useCallback(() => {
    if (!permissions.canEditAll) {
      showToast('Akses ditolak: Hanya Ketua Kelas yang dapat mereset hasil spin', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      generatedGroups: [],
      selectedIndividual: null,
    }));
    showToast('Hasil spin di-reset');
  }, [permissions.canEditAll, showToast]);

  const prepareIndividualSpin = useCallback(() => {
    const result = spinIndividualUseCase(state.participants, role);
    if (!result.ok || !result.data) {
      showToast(result.message, 'error');
      return null;
    }
    return result.data;
  }, [state.participants, role, showToast]);

  const completeIndividualSpin = useCallback(
    (winner: string, removeWinner: boolean) => {
      setState((prev) => ({
        ...prev,
        selectedIndividual: winner,
        participants: removeWinner
          ? prev.participants.filter((name) => name !== winner)
          : prev.participants,
      }));
      showToast(`Terpilih: ${winner}!`);
    },
    [showToast]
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
    login,
    logout,
    togglePiket,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    addTask,
    toggleTask,
    deleteTask,
    addTransaction,
    deleteTransaction,
    addParticipants,
    removeParticipant,
    clearParticipants,
    setGroupCount,
    spinGroups,
    resetGroups,
    prepareIndividualSpin,
    completeIndividualSpin,
  };
}
