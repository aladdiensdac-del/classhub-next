'use client';

import { Atom, CalendarDays, ChevronDown, LogOut, Moon, Sparkles, Sun } from 'lucide-react';
import { AuthUser, DayName, RolePermissions, ThemeMode } from '@/domain/entities/classHub';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface HeaderProps {
  user: AuthUser | null;
  permissions: RolePermissions;
  currentDay: DayName;
  theme: ThemeMode;
  mounted: boolean;
  onChangeDay: (day: DayName) => void;
  onToggleTheme: () => void;
  onLogout: () => void;
}

const DAYS: DayName[] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

const ROLE_BADGE_STYLE: Record<AuthUser['role'], string> = {
  ketua: 'bg-[#fde047] text-[#2d2a26] dark:bg-amber-900 dark:text-amber-100',
  bendahara: 'bg-[#bbf7d0] text-[#2d2a26] dark:bg-emerald-900 dark:text-emerald-100',
  sekretaris: 'bg-[#fbcfe8] text-[#2d2a26] dark:bg-pink-900 dark:text-pink-100',
  siswa: 'bg-[#bae6fd] text-[#2d2a26] dark:bg-sky-900 dark:text-sky-100',
};

export function Header({
  user,
  permissions,
  currentDay,
  theme,
  mounted,
  onChangeDay,
  onToggleTheme,
  onLogout,
}: HeaderProps) {
  const role = user?.role ?? 'siswa';

  return (
    <header className="bg-[#fffdf9] dark:bg-[#1e1c19] border-b-2 border-[#2d2a26] dark:border-[#e7decb] sticky top-0 z-40 shadow-sm transition-colors">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-10 h-10 sm:w-11 sm:h-11 bg-[#fde047] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] rounded-xl flex items-center justify-center -rotate-3 shrink-0">
            <Atom className="w-5 h-5 sm:w-6 sm:h-6 text-[#2d2a26]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="font-handwriting font-bold text-xl sm:text-3xl leading-none text-[#2d2a26] dark:text-[#f5f0e6] truncate">
                Mading{' '}
                <span className="bg-[#bbf7d0] dark:bg-emerald-900 px-1.5 rounded border border-[#2d2a26] dark:border-emerald-400 text-[#2d2a26] dark:text-emerald-100">
                  My Class
                </span>
              </h1>
              <span className="hidden md:inline-flex items-center gap-1 text-xs font-note bg-[#fbcfe8] dark:bg-pink-950 border border-[#2d2a26] dark:border-pink-400 px-2 py-0.5 rounded-full rotate-2 text-[#2d2a26] dark:text-pink-100">
                <Sparkles className="w-3 h-3 shrink-0" />
                <span>Est. 2026</span>
              </span>
            </div>
            <p className="text-[11px] sm:text-xs font-semibold text-stone-700 dark:text-stone-300 mt-0.5 truncate">
              SMA Muhammadiyah 1 Sleman
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <span
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs font-bold border-2 border-[#2d2a26] dark:border-[#e7decb] ${ROLE_BADGE_STYLE[role]}`}
          >
            <RoleIcon role={role} className="w-3.5 h-3.5 shrink-0" />
            <span>{permissions.roleLabel}</span>
          </span>

          <div className="relative">
            <CalendarDays className="w-3.5 h-3.5 absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#2d2a26] dark:text-sky-100" />
            <select
              aria-label="Pilih hari"
              value={currentDay}
              onChange={(e) => onChangeDay(e.target.value as DayName)}
              className="appearance-none bg-[#bae6fd] hover:bg-[#7dd3fc] dark:bg-sky-900 dark:hover:bg-sky-800 text-[#2d2a26] dark:text-sky-100 font-note text-sm sm:text-base font-bold pl-7 sm:pl-8 pr-7 sm:pr-8 py-1.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] sm:shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] focus:outline-none cursor-pointer"
            >
              {DAYS.map((day) => (
                <option key={day} value={day}>
                  {day}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-[#2d2a26] dark:text-sky-100" />
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            className="p-2 rounded-xl bg-[#fffdf9] dark:bg-[#2a2723] text-[#2d2a26] dark:text-[#fde047] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] hover:bg-stone-100 dark:hover:bg-[#38332c] transition cursor-pointer"
          >
            {mounted && theme === 'dark' ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {user && (
            <button
              type="button"
              onClick={onLogout}
              aria-label="Ganti akun"
              title="Ganti Akun / Keluar"
              className="p-2 rounded-xl bg-[#fbcfe8] dark:bg-pink-950 text-[#2d2a26] dark:text-pink-100 border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] hover:opacity-90 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
