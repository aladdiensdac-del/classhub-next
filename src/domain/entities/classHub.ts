export type UserRole = 'ketua' | 'bendahara' | 'sekretaris' | 'siswa';

export type DayName = 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';

export type TabId = 'beranda' | 'kas' | 'kelompok' | 'akun';

export type TransactionType = 'masuk' | 'keluar';

export type ThemeMode = 'light' | 'dark';

export type Locale = 'id' | 'en';

export type SpinMode = 'kelompok' | 'individu';

export type StickyColorVariant = 'yellow' | 'blue' | 'pink' | 'green';

export interface AuthUser {
  email: string;
  role: UserRole;
}

export interface RolePermissions {
  canEditKas: boolean;
  canEditScheduleAndTasks: boolean;
  canEditAll: boolean;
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

export interface ClassHubState {
  schedule: WeeklySchedule;
  tasks: TaskItem[];
  transactions: TransactionItem[];
  participants: string[];
  groupCount: number;
  generatedGroups: GroupAssignment[];
  selectedIndividual: string | null;
}
