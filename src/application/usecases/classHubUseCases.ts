import {
  AuthUser,
  CountdownEvent,
  CountdownInput,
  DayName,
  GroupAssignment,
  Locale,
  MoodCheckIn,
  MoodType,
  ScheduleItem,
  ShoutoutInput,
  ShoutoutItem,
  StickyColorVariant,
  StudentInput,
  StudentItem,
  StudentProfileMetaInput,
  TaskItem,
  TransactionItem,
  TransactionType,
  UserRole,
  WeeklySchedule,
} from '@/domain/entities/classHub';
import {
  getRolePermissions,
  normalizeStudentKey,
  parseLoginIdentity,
} from '@/domain/services/formatters';
import { getDayLabel, getRoleLabel, TRANSLATIONS } from '@/domain/services/i18n';

export interface UseCaseResult<T> {
  ok: boolean;
  data?: T;
  message: string;
}

const GROUP_COLORS: StickyColorVariant[] = ['yellow', 'blue', 'pink', 'green'];

export function loginUseCase(rawInput: string, locale: Locale = 'id'): UseCaseResult<AuthUser> {
  const t = TRANSLATIONS[locale].toast;
  const parsed = parseLoginIdentity(rawInput);
  if (!parsed) {
    return { ok: false, message: t.emptyEmail };
  }
  const roleLabel = getRoleLabel(parsed.role, locale);
  return {
    ok: true,
    data: {
      id: parsed.id,
      name: parsed.name,
      email: `${parsed.id}@xi-ipa.classhub`,
      role: parsed.role,
    },
    message: t.loginSuccess(`${parsed.name} (${roleLabel})`),
  };
}

export function togglePiketUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canCheckPiketAndTasks) {
    return { ok: false, message: t.denyPiket };
  }

  const dayData = schedule[day];
  const target = dayData.piket[index];
  if (!target) {
    return { ok: false, message: t.piketNotFound };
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
    message: nextDone ? t.piketDone(target.name) : t.piketUpdated(target.name),
  };
}

export function addPiketMemberUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  name: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denyPiketScheduleEdit };
  }

  const cleanName = name.trim();
  if (!cleanName) {
    return { ok: false, message: t.piketNameRequired };
  }

  const dayData = schedule[day];
  const exists = dayData.piket.some(
    (m) => m.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (exists) {
    return { ok: false, message: t.piketDuplicate(cleanName) };
  }

  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        piket: [...dayData.piket, { name: cleanName, done: false }],
      },
    },
    message: t.piketAdded(cleanName, getDayLabel(day, locale)),
  };
}

export function updatePiketMemberUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  name: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denyPiketScheduleEdit };
  }

  const dayData = schedule[day];
  if (!dayData.piket[index]) {
    return { ok: false, message: t.piketNotFound };
  }

  const cleanName = name.trim();
  if (!cleanName) {
    return { ok: false, message: t.piketNameRequired };
  }

  const exists = dayData.piket.some(
    (m, idx) => idx !== index && m.name.trim().toLowerCase() === cleanName.toLowerCase()
  );
  if (exists) {
    return { ok: false, message: t.piketDuplicate(cleanName) };
  }

  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        piket: dayData.piket.map((m, idx) =>
          idx === index ? { ...m, name: cleanName } : m
        ),
      },
    },
    message: t.piketRenamed(cleanName),
  };
}

export function deletePiketMemberUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denyPiketScheduleEdit };
  }

  const dayData = schedule[day];
  const target = dayData.piket[index];
  if (!target) {
    return { ok: false, message: t.piketNotFound };
  }

  return {
    ok: true,
    data: {
      ...schedule,
      [day]: {
        ...dayData,
        piket: dayData.piket.filter((_, idx) => idx !== index),
      },
    },
    message: t.piketDeleted(target.name),
  };
}

export function addScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  item: ScheduleItem,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyScheduleAdd };
  }

  const cleanSubject = item.subject.trim();
  const cleanTeacher = item.teacher.trim();
  const cleanTime = item.time.trim();
  if (!cleanSubject || !cleanTeacher || !cleanTime) {
    return { ok: false, message: t.scheduleRequired };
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
            tag: item.tag.trim() || 'Kelas',
          },
        ],
      },
    },
    message: t.scheduleAdded(cleanSubject, getDayLabel(day, locale)),
  };
}

export function updateScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  item: ScheduleItem,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyScheduleEdit };
  }

  const dayData = schedule[day];
  if (!dayData.mapel[index]) {
    return { ok: false, message: t.scheduleNotFound };
  }

  const cleanSubject = item.subject.trim();
  const cleanTeacher = item.teacher.trim();
  const cleanTime = item.time.trim();
  if (!cleanSubject || !cleanTeacher || !cleanTime) {
    return { ok: false, message: t.scheduleRequired };
  }

  const updatedMapel = dayData.mapel.map((m, idx) =>
    idx === index
      ? {
          ...item,
          time: cleanTime,
          subject: cleanSubject,
          teacher: cleanTeacher,
          tag: item.tag.trim() || 'Kelas',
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
    message: t.scheduleUpdated(cleanSubject),
  };
}

export function deleteScheduleItemUseCase(
  schedule: WeeklySchedule,
  day: DayName,
  index: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<WeeklySchedule> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyScheduleDelete };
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
    message: t.scheduleDeleted(getDayLabel(day, locale)),
  };
}

export function addTaskUseCase(
  tasks: TaskItem[],
  subject: string,
  desc: string,
  deadline: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<TaskItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyTaskAdd };
  }

  const cleanSubject = subject.trim();
  const cleanDesc = desc.trim();
  if (!cleanSubject || !cleanDesc || !deadline) {
    return { ok: false, message: t.taskRequired };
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
    message: t.taskAdded,
  };
}

export function toggleTaskUseCase(
  tasks: TaskItem[],
  id: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<TaskItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canCheckPiketAndTasks) {
    return { ok: false, message: t.denyTaskToggle };
  }

  return {
    ok: true,
    data: tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    ),
    message: t.taskUpdated,
  };
}

export function deleteTaskUseCase(
  tasks: TaskItem[],
  id: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<TaskItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyTaskDelete };
  }

  return {
    ok: true,
    data: tasks.filter((task) => task.id !== id),
    message: t.taskDeleted,
  };
}

export function addTransactionUseCase(
  transactions: TransactionItem[],
  type: TransactionType,
  title: string,
  amount: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<TransactionItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditKas) {
    return { ok: false, message: t.denyKasAdd };
  }

  const cleanTitle = title.trim();
  if (!cleanTitle || Number.isNaN(amount) || amount < 500) {
    return { ok: false, message: t.kasInvalid };
  }

  const newTx: TransactionItem = {
    id: Date.now(),
    type,
    title: cleanTitle,
    amount,
    date: new Date().toLocaleDateString(locale === 'en' ? 'en-US' : 'id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  };

  return {
    ok: true,
    data: [newTx, ...transactions],
    message: t.kasAdded,
  };
}

export function deleteTransactionUseCase(
  transactions: TransactionItem[],
  id: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<TransactionItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditKas) {
    return { ok: false, message: t.denyKasDelete };
  }

  return {
    ok: true,
    data: transactions.filter((tx) => tx.id !== id),
    message: t.kasDeleted,
  };
}

export function updateKasTargetUseCase(
  target: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<number> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditKas) {
    return { ok: false, message: t.denyKasTarget };
  }

  if (Number.isNaN(target) || target < 10000) {
    return { ok: false, message: t.kasTargetInvalid };
  }

  return {
    ok: true,
    data: Math.round(target),
    message: t.kasTargetUpdated,
  };
}

export function addParticipantsUseCase(
  current: string[],
  rawInput: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<string[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denyParticipantsEdit };
  }

  const parsed = rawInput
    .split(/[\n,;]+/)
    .map((name) => name.trim())
    .filter((name) => name.length > 0);

  if (parsed.length === 0) {
    return { ok: false, message: t.participantsEmpty };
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
    return { ok: false, message: t.participantsDuplicate };
  }

  return {
    ok: true,
    data: [...current, ...uniqueAdditions],
    message: t.participantsAdded(uniqueAdditions.length),
  };
}

export function removeParticipantUseCase(
  current: string[],
  index: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<string[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denyParticipantRemove };
  }

  return {
    ok: true,
    data: current.filter((_, idx) => idx !== index),
    message: t.participantRemoved,
  };
}

export function spinGroupsUseCase(
  participants: string[],
  groupCount: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<GroupAssignment[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denySpinGroup };
  }

  if (participants.length < 2) {
    return { ok: false, message: t.minParticipantsGroup };
  }

  if (groupCount < 2) {
    return { ok: false, message: t.minGroupCount };
  }

  if (groupCount > participants.length) {
    return {
      ok: false,
      message: t.groupCountExceeds(groupCount, participants.length),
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
    message: t.groupsGenerated(participants.length, groupCount),
  };
}

export function spinIndividualUseCase(
  participants: string[],
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<{ winner: string; winnerIndex: number }> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditAll) {
    return { ok: false, message: t.denySpinIndividual };
  }

  if (participants.length < 2) {
    return { ok: false, message: t.minParticipantsSpin };
  }

  const winnerIndex = Math.floor(Math.random() * participants.length);
  const winner = participants[winnerIndex];

  return {
    ok: true,
    data: { winner, winnerIndex },
    message: t.selectedWinner(winner),
  };
}

export function addStudentUseCase(
  students: StudentItem[],
  input: StudentInput,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<StudentItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditStudents) {
    return { ok: false, message: t.denyStudentEdit };
  }

  const cleanName = input.name.trim();
  const cleanNis = input.nis.trim();
  if (!cleanName || !cleanNis) {
    return { ok: false, message: t.studentRequired };
  }

  if (!/^\d{4,12}$/.test(cleanNis)) {
    return { ok: false, message: t.studentNisInvalid };
  }

  const duplicate = students.some((s) => s.nis.trim().toLowerCase() === cleanNis.toLowerCase());
  if (duplicate) {
    return { ok: false, message: t.studentNisDuplicate(cleanNis) };
  }

  const newStudent: StudentItem = {
    id: Date.now(),
    name: cleanName,
    nis: cleanNis,
    gender: input.gender,
  };

  return {
    ok: true,
    data: [...students, newStudent],
    message: t.studentAdded(cleanName),
  };
}

export function updateStudentUseCase(
  students: StudentItem[],
  id: number,
  input: StudentInput,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<StudentItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditStudents) {
    return { ok: false, message: t.denyStudentEdit };
  }

  const target = students.find((s) => s.id === id);
  if (!target) {
    return { ok: false, message: t.studentNotFound };
  }

  const cleanName = input.name.trim();
  const cleanNis = input.nis.trim();
  if (!cleanName || !cleanNis) {
    return { ok: false, message: t.studentRequired };
  }

  if (!/^\d{4,12}$/.test(cleanNis)) {
    return { ok: false, message: t.studentNisInvalid };
  }

  const duplicate = students.some(
    (s) => s.id !== id && s.nis.trim().toLowerCase() === cleanNis.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, message: t.studentNisDuplicate(cleanNis) };
  }

  return {
    ok: true,
    data: students.map((s) =>
      s.id === id ? { ...s, name: cleanName, nis: cleanNis, gender: input.gender } : s
    ),
    message: t.studentUpdated(cleanName),
  };
}

export function deleteStudentUseCase(
  students: StudentItem[],
  id: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<StudentItem[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditStudents) {
    return { ok: false, message: t.denyStudentEdit };
  }

  const target = students.find((s) => s.id === id);
  if (!target) {
    return { ok: false, message: t.studentNotFound };
  }

  return {
    ok: true,
    data: students.filter((s) => s.id !== id),
    message: t.studentDeleted(target.name),
  };
}

export function updateStudentProfileMetaUseCase(
  students: StudentItem[],
  id: number,
  input: StudentProfileMetaInput,
  currentUserId: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<StudentItem[]> {
  const t = TRANSLATIONS[locale].toast;
  const target = students.find((s) => s.id === id);
  if (!target) {
    return { ok: false, message: t.studentNotFound };
  }

  const isOwnCard =
    Boolean(currentUserId) && normalizeStudentKey(target.name) === currentUserId;
  if (!getRolePermissions(role).canEditStudents && !isOwnCard) {
    return { ok: false, message: t.denyProfileMetaEdit };
  }

  const cleanBio = input.bio.trim().slice(0, 120);
  const cleanSong = input.favoriteSong.trim().slice(0, 80);

  return {
    ok: true,
    data: students.map((s) =>
      s.id === id
        ? {
            ...s,
            bio: cleanBio || undefined,
            favoriteSong: cleanSong || undefined,
          }
        : s
    ),
    message: t.profileMetaUpdated(target.name),
  };
}

export function addCountdownEventUseCase(
  events: CountdownEvent[],
  input: CountdownInput,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<CountdownEvent[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyCountdownEdit };
  }

  const cleanTitle = input.title.trim();
  const cleanDate = input.date.trim();
  if (!cleanTitle || !cleanDate) {
    return { ok: false, message: t.countdownRequired };
  }

  const newEvent: CountdownEvent = {
    id: Date.now(),
    title: cleanTitle,
    date: cleanDate,
    category: input.category,
    note: input.note?.trim() || undefined,
  };

  return {
    ok: true,
    data: [...events, newEvent],
    message: t.countdownAdded(cleanTitle),
  };
}

export function deleteCountdownEventUseCase(
  events: CountdownEvent[],
  id: number,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<CountdownEvent[]> {
  const t = TRANSLATIONS[locale].toast;
  if (!getRolePermissions(role).canEditScheduleAndTasks) {
    return { ok: false, message: t.denyCountdownEdit };
  }

  const target = events.find((e) => e.id === id);
  if (!target) {
    return { ok: false, message: t.scheduleNotFound };
  }

  return {
    ok: true,
    data: events.filter((e) => e.id !== id),
    message: t.countdownDeleted(target.title),
  };
}

export const MOOD_CHECKIN_XP = 10;
export const SHOUTOUT_XP = 5;

export function submitMoodCheckInUseCase(
  checkIns: MoodCheckIn[],
  date: string,
  mood: MoodType,
  userEmail: string,
  locale: Locale = 'id'
): UseCaseResult<{ checkIns: MoodCheckIn[]; xpAwarded: number }> {
  const t = TRANSLATIONS[locale].toast;
  const cleanEmail = userEmail.trim().toLowerCase();
  if (!cleanEmail || !date) {
    return { ok: false, message: t.moodFailed };
  }

  const alreadyCheckedIn = checkIns.some(
    (entry) => entry.date === date && entry.userEmail.toLowerCase() === cleanEmail
  );
  if (alreadyCheckedIn) {
    return { ok: false, message: t.moodAlreadyCheckedIn };
  }

  const nextEntry: MoodCheckIn = {
    date,
    mood,
    userEmail: cleanEmail,
  };

  return {
    ok: true,
    data: {
      checkIns: [nextEntry, ...checkIns],
      xpAwarded: MOOD_CHECKIN_XP,
    },
    message: t.moodCheckedIn(MOOD_CHECKIN_XP),
  };
}

export function addShoutoutUseCase(
  shoutouts: ShoutoutItem[],
  input: ShoutoutInput,
  fromName: string,
  fromEmail: string,
  locale: Locale = 'id'
): UseCaseResult<{ shoutouts: ShoutoutItem[]; xpAwarded: number }> {
  const t = TRANSLATIONS[locale].toast;
  const cleanTo = input.to.trim();
  const cleanMessage = input.message.trim();

  if (!cleanTo || !cleanMessage) {
    return { ok: false, message: t.shoutoutRequired };
  }

  if (cleanMessage.length > 180) {
    return { ok: false, message: t.shoutoutTooLong };
  }

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  const newShoutout: ShoutoutItem = {
    id: Date.now(),
    from: fromName.trim() || 'Teman Sekelas',
    fromEmail: fromEmail.trim().toLowerCase(),
    to: cleanTo,
    message: cleanMessage,
    colorVariant: input.colorVariant,
    createdAt: `${hh}:${mm}`,
  };

  return {
    ok: true,
    data: {
      shoutouts: [newShoutout, ...shoutouts],
      xpAwarded: SHOUTOUT_XP,
    },
    message: t.shoutoutAdded(cleanTo, SHOUTOUT_XP),
  };
}

export function deleteShoutoutUseCase(
  shoutouts: ShoutoutItem[],
  id: number,
  userEmail: string,
  role: UserRole,
  locale: Locale = 'id'
): UseCaseResult<ShoutoutItem[]> {
  const t = TRANSLATIONS[locale].toast;
  const target = shoutouts.find((s) => s.id === id);
  if (!target) {
    return { ok: false, message: t.shoutoutNotFound };
  }

  const isOwner = target.fromEmail.toLowerCase() === userEmail.trim().toLowerCase();
  const canModerate = getRolePermissions(role).canEditScheduleAndTasks;
  if (!isOwner && !canModerate) {
    return { ok: false, message: t.denyShoutoutDelete };
  }

  return {
    ok: true,
    data: shoutouts.filter((s) => s.id !== id),
    message: t.shoutoutDeleted,
  };
}
