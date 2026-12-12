'use client';

import { Dices, Home, IdCard, PiggyBank, Pin } from 'lucide-react';
import { AuthUser, RolePermissions, TabId } from '@/domain/entities/classHub';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface SidebarProps {
  user: AuthUser | null;
  permissions: RolePermissions;
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const FEATURE_ITEMS: {
  id: TabId;
  label: string;
  desc: string;
  icon: typeof Home;
  iconColor: string;
}[] = [
  {
    id: 'beranda',
    label: 'Beranda Kelas',
    desc: 'Jadwal, piket & tugas',
    icon: Home,
    iconColor: 'text-amber-700 dark:text-amber-300',
  },
  {
    id: 'kas',
    label: 'Buku Kas Kelas',
    desc: 'Saldo, pemasukan & nota',
    icon: PiggyBank,
    iconColor: 'text-emerald-700 dark:text-emerald-400',
  },
  {
    id: 'kelompok',
    label: 'Spin Kelompok',
    desc: 'Bagi kelompok & pilih 1 orang',
    icon: Dices,
    iconColor: 'text-sky-700 dark:text-sky-400',
  },
];

export function Sidebar({ user, permissions, activeTab, onSelectTab }: SidebarProps) {
  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 gap-4 sticky top-24 self-start">
      <div className="scrap-card rounded-2xl p-4">
        <div className="washi-tape" />
        <p className="text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-3 px-1 flex items-center gap-1.5">
          <Pin className="w-3.5 h-3.5 shrink-0" />
          <span>Menu Fitur Kelas</span>
        </p>

        <nav className="space-y-2" aria-label="Navigasi Fitur">
          {FEATURE_ITEMS.map(({ id, label, desc, icon: Icon, iconColor }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTab(id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl border-2 transition cursor-pointer flex items-center gap-3 ${
                  isActive
                    ? 'bg-[#fde047] text-[#2d2a26] border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] font-bold'
                    : 'bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] border-transparent hover:border-[#2d2a26] dark:hover:border-[#e7decb]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-white text-[#2d2a26]'
                      : 'bg-[#f4efe6] dark:bg-[#1e1c19]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#2d2a26]' : iconColor}`} />
                </div>
                <div className="min-w-0">
                  <div className="text-sm leading-tight truncate">{label}</div>
                  <div
                    className={`font-note text-xs truncate ${
                      isActive
                        ? 'text-stone-800'
                        : 'text-stone-600 dark:text-stone-400'
                    }`}
                  >
                    {desc}
                  </div>
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sticky-blue rounded-2xl p-4 rotate-1 relative space-y-1.5">
        <p className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
          <IdCard className="w-3.5 h-3.5 shrink-0" />
          <span>Hak Akses Akun</span>
        </p>
        <p className="font-handwriting text-2xl font-bold leading-tight flex items-center gap-2">
          <RoleIcon role={user?.role ?? 'siswa'} className="w-5 h-5 shrink-0" />
          <span>{permissions.roleLabel}</span>
        </p>
        <p className="font-note text-xs opacity-85 truncate">
          {user?.email ?? 'Belum masuk'}
        </p>
        <p className="text-[11px] font-semibold pt-1 border-t border-[#2d2a26]/20 dark:border-sky-300/20">
          {permissions.canEditAll
            ? 'Akses penuh semua fitur'
            : permissions.canEditKas
              ? 'Bisa mengedit Buku Kas'
              : permissions.canEditScheduleAndTasks
                ? 'Bisa mengatur Jadwal & Tugas'
                : 'Mode lihat saja (read-only)'}
        </p>
      </div>
    </aside>
  );
}
