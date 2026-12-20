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

export function normalizeStudentKey(name: string): string {
  const cleaned = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return cleaned || 'murid';
}

export function parseLoginIdentity(rawInput: string): {
  id: string;
  name: string;
  role: UserRole;
} | null {
  const trimmed = rawInput.trim().replace(/\s+/g, ' ');
  if (!trimmed) return null;

  // Support legacy email-style login gracefully (e.g. ketua@kelas.sch.id)
  if (trimmed.includes('@')) {
    const localPart = trimmed.split('@')[0] || 'Murid';
    const role = resolveUserRole(trimmed);
    const cleanName = localPart
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
    return {
      id: normalizeStudentKey(cleanName),
      name: cleanName || 'Murid',
      role,
    };
  }

  // Detect role keyword at the end:
  // Examples: "Budi - Ketua Kelas", "Siti (Bendahara)", "Andi Sekretaris", "Rafi - Murid"
  const roleSuffixRegex =
    /(?:(?:\s*[-–—|:/,]\s*|\s*\(\s*|\s+))(ketua(?:\s+kelas)?|bendahara(?:\s+kelas)?|sekretaris(?:\s+kelas)?|sekertaris(?:\s+kelas)?|murid|siswa)\s*\)?$/i;

  let role: UserRole = 'siswa';
  let cleanName = trimmed;

  const match = trimmed.match(roleSuffixRegex);
  if (match && match.index !== undefined) {
    const keyword = match[1].toLowerCase();
    if (keyword.startsWith('ketua')) {
      role = 'ketua';
    } else if (keyword.startsWith('bendahara')) {
      role = 'bendahara';
    } else if (keyword.startsWith('sekretaris') || keyword.startsWith('sekertaris')) {
      role = 'sekretaris';
    } else {
      role = 'siswa';
    }
    cleanName = trimmed
      .slice(0, match.index)
      .replace(/[\s\-–—|:/,(]+$/g, '')
      .trim();
  } else {
    // Also handle standalone role text (e.g. just "Ketua Kelas")
    const lower = trimmed.toLowerCase();
    if (lower === 'ketua' || lower === 'ketua kelas') {
      role = 'ketua';
      cleanName = 'Ketua Kelas';
    } else if (lower === 'bendahara' || lower === 'bendahara kelas') {
      role = 'bendahara';
      cleanName = 'Bendahara';
    } else if (
      lower === 'sekretaris' ||
      lower === 'sekertaris' ||
      lower === 'sekretaris kelas' ||
      lower === 'sekertaris kelas'
    ) {
      role = 'sekretaris';
      cleanName = 'Sekretaris';
    }
  }

  if (!cleanName) {
    cleanName =
      role === 'ketua'
        ? 'Ketua Kelas'
        : role === 'bendahara'
          ? 'Bendahara'
          : role === 'sekretaris'
            ? 'Sekretaris'
            : 'Murid';
  }

  return {
    id: normalizeStudentKey(cleanName),
    name: cleanName,
    role,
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
