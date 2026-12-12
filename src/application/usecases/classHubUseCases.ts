import {
  AuthUser,
  DayName,
  GroupAssignment,
  ScheduleItem,
  StickyColorVariant,
  TaskItem,
  TransactionItem,
  TransactionType,
  UserRole,
  WeeklySchedule,
} from '@/domain/entities/classHub';
import { getRolePermissions, resolveUserRole } from '@/domain/services/formatters';

export interface UseCaseResult<T> {
  ok: boolean;
  data?: T;
  message: string;
}

const GROUP_COLORS: StickyColorVariant[] = ['yellow', 'blue', 'pink', 'green'];

export function loginUseCase(email: string): UseCaseResult<AuthUser> {
  const trimmed = email.trim();
  if (!trimmed) {
    return { ok: false, message: 'Email tidak boleh kosong' };
  }
  const role = resolveUserRole(trimmed);
  const perms = getRolePermissions(role);
  return {
    ok: true,
    data: { email: trimmed, role },
    message: `Berhasil masuk sebagai ${perms.roleLabel}!`,
  };
}

export function togglePiketUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  role: UserRole
): UseCaseResult<WeeklySchedule> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah piket',
    };
  }

  const dayData = schedule[day];
  const target = dayData.piket[index];
  if (!target) {
    return { ok: false, message: 'Petugas piket tidak ditemukan' };
  }

  const nextDone = !target.done;
  const updatedPiket = dayData.piket.map((member, idx) =>
    idx === index ? { ...member, done: nextDone } : member
  );

  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        piket: updatedPiket,
      },
    },
    message: nextDone ? `${target.name} sudah piket!` : `Status ${target.name} diubah`,
  };
}

export function addScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  item: ScheduleItem,
  role: UserRole
): UseCaseResult<WeeklySchedule> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengatur jadwal',
    };
  }

  const cleanSubject = item.subject.trim();
  const cleanTeacher = item.teacher.trim();
  const cleanTime = item.time.trim();
  if (!cleanSubject || !cleanTeacher || !cleanTime) {
    return { ok: false, message: 'Jam, nama mapel, dan guru wajib diisi' };
  }

  const dayData = schedule[day];
  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        mapel: [
          ...dayData.mapel,
          {
            ...item,
            time: cleanTime,
            subject: cleanSubject,
            teacher: cleanTeacher,
            tag: item.tag.trim() || '📚 Kelas',
          },
        ],
      },
    },
    message: `Jadwal ${cleanSubject} ditambahkan ke hari ${day}!`,
  };
}

export function updateScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  item: ScheduleItem,
  role: UserRole
): UseCaseResult<WeeklySchedule> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah jadwal',
    };
  }

  const dayData = schedule[day];
  if (!dayData.mapel[index]) {
    return { ok: false, message: 'Jadwal tidak ditemukan' };
  }

  const cleanSubject = item.subject.trim();
  const cleanTeacher = item.teacher.trim();
  const cleanTime = item.time.trim();
  if (!cleanSubject || !cleanTeacher || !cleanTime) {
    return { ok: false, message: 'Jam, nama mapel, dan guru wajib diisi' };
  }

  const updatedMapel = dayData.mapel.map((m, idx) =>
    idx === index
      ? {
          ...item,
          time: cleanTime,
          subject: cleanSubject,
          teacher: cleanTeacher,
          tag: item.tag.trim() || '📚 Kelas',
        }
      : m
  );

  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        mapel: updatedMapel,
      },
    },
    message: `Jadwal ${cleanSubject} diperbarui!`,
  };
}

export function deleteScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  role: UserRole
): UseCaseResult<WeeklySchedule> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menghapus jadwal',
    };
  }

  const dayData = schedule[day];
  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        mapel: dayData.mapel.filter((_, idx) => idx !== index),
      },
    },
    message: `Jadwal hari ${day} dihapus`,
  };
}

export function addTaskUseCase(
  tasks: TaskItem[],
  subject: string,
  desc: string,
  deadline: string,
  role: UserRole
): UseCaseResult<TaskItem[]> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menambah tugas',
    };
  }

  const cleanSubject = subject.trim();
  const cleanDesc = desc.trim();
  if (!cleanSubject || !cleanDesc || !deadline) {
    return { ok: false, message: 'Lengkapi semua data tugas' };
  }

  const newTask: TaskItem = {
    id: Date.now(),
    subject: cleanSubject,
    desc: cleanDesc,
    deadline,
    completed: false,
  };

  return {
    ok: true,
    data: [newTask, ...tasks],
    message: 'Catatan tugas ditambahkan!',
  };
}

export function toggleTaskUseCase(
  tasks: TaskItem[],
  id: number,
  role: UserRole
): UseCaseResult<TaskItem[]> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat mengubah status tugas',
    };
  }

  return {
    ok: true,
    data: tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ),
    message: 'Status tugas diperbarui',
  };
}

export function deleteTaskUseCase(
  tasks: TaskItem[],
  id: number,
  role: UserRole
): UseCaseResult<TaskItem[]> {
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Sekretaris atau Ketua Kelas yang dapat menghapus tugas',
    };
  }

  return {
    ok: true,
    data: tasks.filter((task) => task.id !== id),
    message: 'Tugas dihapus',
  };
}

export function addTransactionUseCase(
  transactions: TransactionItem[],
  type: TransactionType,
  title: string,
  amount: number,
  role: UserRole
): UseCaseResult<TransactionItem[]> {
  if (!getRolePermissions(role).canEditKas) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Bendahara atau Ketua Kelas yang dapat mencatat kas',
    };
  }

  const cleanTitle = title.trim();
  if (!cleanTitle || Number.isNaN(amount) || amount < 500) {
    return {
      ok: false,
      message: 'Keterangan wajib diisi dan nominal minimal Rp 500',
    };
  }

  const newTx: TransactionItem = {
    id: Date.now(),
    type,
    title: cleanTitle,
    amount,
    date: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };

  return {
    ok: true,
    data: [newTx, ...transactions],
    message: 'Nota kas dicatat!',
  };
}

export function deleteTransactionUseCase(
  transactions: TransactionItem[],
  id: number,
  role: UserRole
): UseCaseResult<TransactionItem[]> {
  if (!getRolePermissions(role).canEditKas) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Bendahara atau Ketua Kelas yang dapat menghapus nota kas',
    };
  }

  return {
    ok: true,
    data: transactions.filter((tx) => tx.id !== id),
    message: 'Nota kas dihapus',
  };
}

export function addParticipantsUseCase(
  current: string[],
  rawInput: string,
  role: UserRole
): UseCaseResult<string[]> {
  if (!getRolePermissions(role).canEditAll) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Ketua Kelas yang dapat mengubah peserta spin',
    };
  }

  const parsed = rawInput
    .split(/[\n,;]+/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  if (parsed.length === 0) {
    return { ok: false, message: 'Masukkan minimal satu nama peserta' };
  }

  const existingSet = new Set(current.map((n) => n.toLowerCase()));
  const uniqueAdditions: string[] = [];

  for (const name of parsed) {
    const key = name.toLowerCase();
    if (!existingSet.has(key)) {
      existingSet.add(key);
      uniqueAdditions.push(name);
    }
  }

  if (uniqueAdditions.length === 0) {
    return { ok: false, message: 'Semua nama tersebut sudah ada di daftar peserta' };
  }

  return {
    ok: true,
    data: [...current, ...uniqueAdditions],
    message: `${uniqueAdditions.length} peserta ditambahkan!`,
  };
}

export function removeParticipantUseCase(
  current: string[],
  index: number,
  role: UserRole
): UseCaseResult<string[]> {
  if (!getRolePermissions(role).canEditAll) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Ketua Kelas yang dapat menghapus peserta',
    };
  }

  return {
    ok: true,
    data: current.filter((_, idx) => idx !== index),
    message: 'Peserta dihapus',
  };
}

export function spinGroupsUseCase(
  participants: string[],
  groupCount: number,
  role: UserRole
): UseCaseResult<GroupAssignment[]> {
  if (!getRolePermissions(role).canEditAll) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Ketua Kelas yang dapat memutar spin kelompok',
    };
  }

  if (participants.length < 2) {
    return { ok: false, message: 'Minimal harus ada 2 peserta untuk dibagi kelompok' };
  }

  if (groupCount < 2) {
    return { ok: false, message: 'Jumlah kelompok minimal 2' };
  }

  if (groupCount > participants.length) {
    return {
      ok: false,
      message: `Jumlah kelompok (${groupCount}) melebihi jumlah peserta (${participants.length})`,
    };
  }

  const shuffled = [...participants];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const groups: GroupAssignment[] = Array.from({ length: groupCount }, (_, idx) => ({
    groupNumber: idx + 1,
    groupName: `Kelompok ${idx + 1}`,
    members: [],
    colorVariant: GROUP_COLORS[idx % GROUP_COLORS.length],
  }));

  shuffled.forEach((member, idx) => {
    groups[idx % groupCount].members.push(member);
  });

  return {
    ok: true,
    data: groups,
    message: `Berhasil membagi ${participants.length} peserta ke dalam ${groupCount} kelompok!`,
  };
}

export function spinIndividualUseCase(
  participants: string[],
  role: UserRole
): UseCaseResult<{ winner: string; winnerIndex: number }> {
  if (!getRolePermissions(role).canEditAll) {
    return {
      ok: false,
      message: 'Akses ditolak: Hanya Ketua Kelas yang dapat memutar spin',
    };
  }

  if (participants.length < 2) {
    return { ok: false, message: 'Minimal harus ada 2 peserta untuk memutar spin' };
  }

  const winnerIndex = Math.floor(Math.random() * participants.length);
  const winner = participants[winnerIndex];

  return {
    ok: true,
    data: { winner, winnerIndex },
    message: `Terpilih: ${winner}!`,
  };
}
