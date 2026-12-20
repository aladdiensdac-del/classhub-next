import {
  DayName,
  KasSummary,
  Locale,
  RolePermissions,
  TransactionItem,
  UserRole,
} from '@/domain/entities/classHub';

export const DAYS_ORDER: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function getNextDay(day: DayName): DayName {
  const idx = DAYS_ORDER.indexOf(day);
  return DAYS_ORDER[(idx + 1) % DAYS_ORDER.length];
}

export function getPrevDay(day: DayName): DayName {
  const idx = DAYS_ORDER.indexOf(day);
  return DAYS_ORDER[(idx - 1 + DAYS_ORDER.length) % DAYS_ORDER.length];
}

export function getDateLabelForDay(
  day: DayName,
  locale: Locale = 'id',
  referenceDate: Date = new Date()
): string {
  const targetIdx = DAYS_ORDER.indexOf(day);
  const jsDay = referenceDate.getDay();
  const mondayOffset = jsDay === 0 ? -6 : 1 - jsDay;
  const date = new Date(referenceDate);
  date.setDate(referenceDate.getDate() + mondayOffset + targetIdx);
  return date.toLocaleDateString(locale === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatRupiah(amount: number): string {
  return 'Rp ' + amount.toLocaleString('id-ID');
}

export function calculateKasSummary(transactions: TransactionItem[]): KasSummary {
  let masuk = 0;
  let keluar = 0;

  for (const tx of transactions) {
    if (tx.type === 'masuk') {
      masuk += tx.amount;
    } else {
      keluar += tx.amount;
    }
  }

  return {
    saldo: masuk - keluar,
    masuk,
    keluar,
  };
}

export function resolveUserRole(email: string): UserRole {
  const normalized = email.trim().toLowerCase();
  if (normalized.includes('ketua') || normalized.includes('admin')) {
    return 'ketua';
  }
  if (normalized.includes('bendahara')) {
    return 'bendahara';
  }
  if (normalized.includes('sekretaris') || normalized.includes('sekertaris')) {
    return 'sekretaris';
  }
  return 'siswa';
}

export function getRolePermissions(role: UserRole): RolePermissions {
  switch (role) {
    case 'ketua':
      return {
        canEditKas: true,
        canEditScheduleAndTasks: true,
        canCheckPiketAndTasks: true,
        canEditAll: true,
        canEditStudents: true,
        isReadOnly: false,
        roleLabel: 'Ketua Kelas',
      };
    case 'bendahara':
      return {
        canEditKas: true,
        canEditScheduleAndTasks: false,
        canCheckPiketAndTasks: true,
        canEditAll: false,
        canEditStudents: false,
        isReadOnly: false,
        roleLabel: 'Bendahara',
      };
    case 'sekretaris':
      return {
        canEditKas: false,
        canEditScheduleAndTasks: true,
        canCheckPiketAndTasks: true,
        canEditAll: false,
        canEditStudents: true,
        isReadOnly: false,
        roleLabel: 'Sekretaris',
      };
    case 'siswa':
    default:
      return {
        canEditKas: false,
        canEditScheduleAndTasks: false,
        canCheckPiketAndTasks: true,
        canEditAll: false,
        canEditStudents: false,
        isReadOnly: true,
        roleLabel: 'Siswa',
      };
  }
}
