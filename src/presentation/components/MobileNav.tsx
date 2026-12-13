'use client';

import { Dices, GraduationCap, Home, PiggyBank, UserRound } from 'lucide-react';
import { Locale, TabId } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface MobileNavProps {
  activeTab: TabId;
  locale: Locale;
  onSelectTab: (tab: TabId) => void;
}

export function MobileNav({ activeTab, locale, onSelectTab }: MobileNavProps) {
  const t = TRANSLATIONS[locale].nav;

  const mobileItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'beranda', label: t.berandaShort, icon: Home },
    { id: 'kas', label: t.kasShort, icon: PiggyBank },
    { id: 'kelompok', label: t.kelompokShort, icon: Dices },
    { id: 'siswa', label: t.siswaShort, icon: GraduationCap },
    { id: 'akun', label: t.akunShort, icon: UserRound },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#fffdf9] dark:bg-[#1e1c19] border-t-2 border-[#2d2a26] dark:border-[#e7decb] px-1.5 py-2 flex justify-around items-center gap-1 z-40">
      {mobileItems.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            className={`flex flex-col items-center gap-0.5 text-[10px] sm:text-[11px] px-2 py-1 min-w-0 flex-1 max-w-[76px] rounded-xl transition cursor-pointer ${
              isActive
                ? 'bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] font-bold shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]'
                : 'text-stone-700 dark:text-stone-300 font-semibold border-2 border-transparent'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span className="truncate max-w-full">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
