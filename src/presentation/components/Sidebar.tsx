'use client';

import Image from 'next/image';
import {
  ChevronRight,
  Dices,
  GraduationCap,
  Home,
  IdCard,
  PiggyBank,
  Pin,
  UserRound,
} from 'lucide-react';
import { AuthUser, Locale, RolePermissions, TabId } from '@/domain/entities/classHub';
import { getRoleAccessSummary, TRANSLATIONS } from '@/domain/services/i18n';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface SidebarProps {
  user: AuthUser | null;
  permissions: RolePermissions;
  activeTab: TabId;
  locale: Locale;
  photoUrl?: string | null;
  onSelectTab: (tab: TabId) => void;
}

export function Sidebar({
  user,
  permissions,
  activeTab,
  locale,
  photoUrl,
  onSelectTab,
}: SidebarProps) {
  const t = TRANSLATIONS[locale].nav;

  const featureItems: {
    id: TabId;
    label: string;
    desc: string;
    icon: typeof Home;
    iconColor: string;
  }[] = [
    {
      id: 'beranda',
      label: t.beranda,
      desc: t.berandaDesc,
      icon: Home,
      iconColor: 'text-amber-700 dark:text-amber-300',
    },
    {
      id: 'kas',
      label: t.kas,
      desc: t.kasDesc,
      icon: PiggyBank,
      iconColor: 'text-emerald-700 dark:text-emerald-400',
    },
    {
      id: 'kelompok',
      label: t.kelompok,
      desc: t.kelompokDesc,
      icon: Dices,
      iconColor: 'text-sky-700 dark:text-sky-400',
    },
    {
      id: 'siswa',
      label: t.siswa,
      desc: t.siswaDesc,
      icon: GraduationCap,
      iconColor: 'text-violet-700 dark:text-violet-400',
    },
    {
      id: 'akun',
      label: t.akun,
      desc: t.akunDesc,
      icon: UserRound,
      iconColor: 'text-pink-700 dark:text-pink-400',
    },
  ];

  return (
    <aside className="hidden md:flex md:flex-col w-64 shrink-0 gap-4 sticky top-24 self-start">
      <div className="scrap-card rounded-2xl p-4">
        <div className="washi-tape" />
        <p className="text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-3 px-1 flex items-center gap-1.5">
          <Pin className="w-3.5 h-3.5 shrink-0" />
          <span>{t.menuTitle}</span>
        </p>

        <nav className="space-y-2" aria-label={t.ariaLabel}>
          {featureItems.map(({ id, label, desc, icon: Icon, iconColor }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onSelectTab(id)}
                className={`group w-full text-left px-3.5 py-2.5 rounded-xl border-2 cursor-pointer flex items-center gap-3 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.97] active:translate-y-0.5 active:shadow-none ${
                  isActive
                    ? 'bg-[#fde047] text-[#2d2a26] border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] translate-x-1 font-bold'
                    : 'bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] border-transparent hover:border-[#2d2a26] dark:hover:border-[#e7decb] hover:translate-x-1 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#2d2a26] dark:hover:shadow-[3px_3px_0px_#000000]'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                    isActive
                      ? 'bg-white text-[#2d2a26] -rotate-3 scale-105'
                      : 'bg-[#f4efe6] dark:bg-[#1e1c19] group-hover:-rotate-6 group-hover:scale-110'
                  }`}
                >
                  <Icon
                    key={`${id}-${isActive ? 'active' : 'idle'}`}
                    className={`w-4 h-4 ${isActive ? 'text-[#2d2a26] nav-icon-pop' : iconColor}`}
                  />
                </div>
                <div className="min-w-0 flex-1">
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
                <ChevronRight
                  className={`w-4 h-4 shrink-0 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                    isActive
                      ? 'opacity-100 translate-x-0 text-[#2d2a26]'
                      : 'opacity-0 -translate-x-2 group-hover:opacity-60 group-hover:translate-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sticky-blue rounded-2xl p-4 rotate-1 relative space-y-1.5 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:rotate-0">
        <p className="text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5">
          <IdCard className="w-3.5 h-3.5 shrink-0" />
          <span>{t.accessTitle}</span>
        </p>
        <p className="font-handwriting text-2xl font-bold leading-tight flex items-center gap-2">
          {photoUrl ? (
            <Image
              src={photoUrl}
              alt=""
              width={28}
              height={28}
              unoptimized
              className="w-7 h-7 rounded-lg object-cover border border-[#2d2a26] shrink-0"
            />
          ) : (
            <RoleIcon role={user?.role ?? 'siswa'} className="w-5 h-5 shrink-0" />
          )}
          <span>{permissions.roleLabel}</span>
        </p>
        <p className="font-note text-xs opacity-85 truncate">
          {user?.email ?? t.notSignedIn}
        </p>
        <p className="text-[11px] font-semibold pt-1 border-t border-[#2d2a26]/20 dark:border-sky-300/20">
          {getRoleAccessSummary(permissions, locale)}
        </p>
      </div>
    </aside>
  );
}
