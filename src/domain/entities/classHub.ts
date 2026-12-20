export type UserRole = 'ketua' | 'bendahara' | 'sekretaris' | 'siswa';

export type DayName = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export type TabId = 'beranda' | 'latihan' | 'kas' | 'kelompok' | 'siswa' | 'akun';

export type Gender = 'L' | 'P';

export type TransactionType = 'masuk' | 'keluar';

export type ThemeMode = 'light' | 'dark';

export type Locale = 'id' | 'en';

export type SpinMode = 'kelompok' | 'individu';

export type StickyColorVariant = 'yellow' | 'blue' | 'pink' | 'green';

export type CountdownCategory = 'ujian' | 'libur' | 'nasional' | 'islami';

export interface CountdownEvent {
  id: number;
  title: string;
  date: string; // YYYY-MM-DD
  category: CountdownCategory;
  note?: string;
}

export interface CountdownInput {
  title: string;
  date: string;
  category: CountdownCategory;
  note?: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface RolePermissions {
  canEditKas: boolean;
  canEditScheduleAndTasks: boolean;
  canCheckPiketAndTasks: boolean;
  canEditAll: boolean;
  canEditStudents: boolean;
  isReadOnly: boolean;
  roleLabel: string;
}

export interface ScheduleItem {
  time: string;
  subject: string;
  teacher: string;
  tag: string;
  colorVariant: StickyColorVariant;
}

export interface PiketMember {
  name: string;
  done: boolean;
}

export interface DaySchedule {
  uniform: string;
  mapel: ScheduleItem[];
  piket: PiketMember[];
}

export type WeeklySchedule = Record<DayName, DaySchedule>;

export interface TaskItem {
  id: number;
  subject: string;
  desc: string;
  deadline: string;
  completed: boolean;
}

export interface TransactionItem {
  id: number;
  type: TransactionType;
  title: string;
  amount: number;
  date: string;
}

export interface KasSummary {
  saldo: number;
  masuk: number;
  keluar: number;
}

export interface GroupAssignment {
  groupNumber: number;
  groupName: string;
  members: string[];
  colorVariant: StickyColorVariant;
}

export interface StudentItem {
  id: number;
  name: string;
  nis: string;
  gender: Gender;
  bio?: string;
  favoriteSong?: string;
}

export interface StudentInput {
  name: string;
  nis: string;
  gender: Gender;
}

export interface StudentProfileMetaInput {
  bio: string;
  favoriteSong: string;
}

export type MoodType = 'semangat' | 'senang' | 'santai' | 'lelah';

export interface MoodCheckIn {
  date: string; // YYYY-MM-DD
  mood: MoodType;
  userEmail: string;
}

export interface ShoutoutItem {
  id: number;
  from: string;
  fromEmail: string;
  to: string;
  message: string;
  colorVariant: StickyColorVariant;
  createdAt: string;
}

export interface ShoutoutInput {
  to: string;
  message: string;
  colorVariant: StickyColorVariant;
}

export type LeagueTier = 'bronze' | 'silver' | 'gold';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface QuizPack {
  id: string;
  subject: string;
  title: string;
  description: string;
  colorVariant: StickyColorVariant;
  questions: QuizQuestion[];
}

export interface StudyCard {
  id: string;
  subject: string;
  title: string;
  summary: string;
  keyPoints: string[];
  colorVariant: StickyColorVariant;
}

export interface LeagueBotMember {
  id: string;
  name: string;
  weeklyXp: number;
  streak: number;
}

export interface DuelChallenge {
  packId: string;
  challengerName: string;
  targetScore: number;
  totalQuestions: number;
  targetTimeSec: number;
}

export interface QuizProgressState {
  hearts: number;
  lastHeartLostAt: number | null;
  lastHeartResetDate: string;
  streak: number;
  lastGoalDate: string | null;
  streakFreezes: number;
  dailyGoalCompletedDate: string | null;
  weeklyXp: number;
  leagueTier: LeagueTier;
  readStudyCardDates: Record<string, string>;
  completedPacksCount: number;
}

export interface StudentProgressProfile {
  studentId: string;
  name: string;
  xp: number;
  quizProgress: QuizProgressState;
}

export interface ClassHubState {
  schedule: WeeklySchedule;
  tasks: TaskItem[];
  transactions: TransactionItem[];
  kasTarget: number;
  students: StudentItem[];
  countdownEvents: CountdownEvent[];
  participants: string[];
  groupCount: number;
  generatedGroups: GroupAssignment[];
  selectedIndividual: string | null;
  xp: number;
  moodCheckIns: MoodCheckIn[];
  shoutouts: ShoutoutItem[];
  quizProgress: QuizProgressState;
  studentProfiles: Record<string, StudentProgressProfile>;
}
