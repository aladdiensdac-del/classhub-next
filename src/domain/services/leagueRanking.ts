import { StudentItem, StudentProgressProfile } from '@/domain/entities/classHub';
import { normalizeStudentKey } from '@/domain/services/formatters';

export interface LeagueRankEntry {
  id: string;
  name: string;
  weeklyXp: number;
  streak: number;
  isUser: boolean;
}

export interface StudentTitleInfo {
  rank: number;
  xp: number;
  streak: number;
  titleRank: 1 | 2 | 3 | null;
}

export function buildLeagueRanking(
  students: StudentItem[],
  studentProfiles: Record<string, StudentProgressProfile>,
  currentUser?: { id: string; name: string; xp: number; streak: number } | null
): LeagueRankEntry[] {
  const entriesMap = new Map<string, LeagueRankEntry>();
  const currentId = currentUser?.id ?? '';

  // 1. Seed all classmates from Student Data starting at 0 XP & 0 streak
  for (const student of students) {
    const key = normalizeStudentKey(student.name);
    entriesMap.set(key, {
      id: key,
      name: student.name,
      weeklyXp: 0,
      streak: 0,
      isUser: Boolean(currentId && key === currentId),
    });
  }

  // 2. Overlay every real student profile (actual earned XP & streak)
  for (const prof of Object.values(studentProfiles)) {
    if (!prof.studentId) continue;
    entriesMap.set(prof.studentId, {
      id: prof.studentId,
      name: prof.name,
      weeklyXp: prof.xp,
      streak: prof.quizProgress?.streak ?? 0,
      isUser: Boolean(currentId && prof.studentId === currentId),
    });
  }

  // 3. Ensure current signed-in student is always present with live XP
  if (currentUser && currentUser.id) {
    entriesMap.set(currentUser.id, {
      id: currentUser.id,
      name: currentUser.name,
      weeklyXp: currentUser.xp,
      streak: currentUser.streak,
      isUser: true,
    });
  }

  return Array.from(entriesMap.values()).sort(
    (a, b) =>
      b.weeklyXp - a.weeklyXp ||
      b.streak - a.streak ||
      a.name.localeCompare(b.name, 'id')
  );
}

export function buildStudentTitleMap(
  students: StudentItem[],
  studentProfiles: Record<string, StudentProgressProfile>
): Record<string, StudentTitleInfo> {
  const ranked = buildLeagueRanking(students, studentProfiles, null);
  const map: Record<string, StudentTitleInfo> = {};

  ranked.forEach((entry, idx) => {
    const rank = idx + 1;
    const titleRank: 1 | 2 | 3 | null =
      entry.weeklyXp > 0 && rank <= 3 ? (rank as 1 | 2 | 3) : null;
    map[entry.id] = {
      rank,
      xp: entry.weeklyXp,
      streak: entry.streak,
      titleRank,
    };
  });

  return map;
}
