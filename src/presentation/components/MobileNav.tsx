'use client';

import { useState } from 'react';
import { Disc3, GraduationCap, Home, PiggyBank, UserRound } from 'lucide-react';
import { Locale, TabId } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface MobileNavProps {
  activeTab: TabId;
  locale: Locale;
  onSelectTab: (tab: TabId) => void;
}

export function MobileNav({ activeTab, locale, onSelectTab }: MobileNavProps) {
  const t = TRANSLATIONS[locale].nav;
  const [spinClickTick, setSpinClickTick] = useState(0);

  const mobileItems: { id: TabId; label: string; icon: typeof Home }[] = [
    { id: 'beranda', label: t.berandaShort, icon: Home },
    { id: 'kas', label: t.kasShort, icon: PiggyBank },
    { id: 'kelompok', label: t.kelompokShort, icon: Disc3 },
    { id: 'siswa', label: t.siswaShort, icon: GraduationCap },
    { id: 'akun', label: t.akunShort, icon: UserRound },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#fffdf9]/95 dark:bg-[#1e1c19]/95 backdrop-blur-sm border-t-2 border-[#2d2a26] dark:border-[#e7decb] px-1.5 py-2 flex justify-around items-center gap-1 z-40">
      {mobileItems.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        const isSpinItem = id === 'kelompok';
        return (
          <button
            key={id}
            type="button"
            aria-current={isActive ? 'page' : undefined}
            onClick={() => {
              if (isSpinItem) {
                setSpinClickTick((prev) => prev + 1);
              }
              onSelectTab(id);
            }}
            className={`group relative flex flex-col items-center gap-0.5 text-[10px] sm:text-[11px] px-2 py-1.5 min-w-0 flex-1 max-w-[78px] rounded-xl cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-90 active:translate-y-0 ${
              isActive
                ? 'bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] font-bold -translate-y-1.5 scale-105 shadow-[2px_3px_0px_#2d2a26] dark:shadow-[2px_3px_0px_#000000]'
                : 'text-stone-700 dark:text-stone-300 font-semibold border-2 border-transparent hover:bg-[#f4efe6] dark:hover:bg-[#2a2723] hover:-translate-y-0.5'
            }`}
          >
            <Icon
              key={isSpinItem ? `spin-${spinClickTick}` : `${id}-${isActive ? 'active' : 'idle'}`}
              className={`w-4 h-4 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isSpinItem && spinClickTick > 0
                  ? 'animate-spin-360'
                  : isActive
                    ? 'nav-icon-pop'
                    : 'group-hover:scale-110 group-hover:-rotate-6'
              }`}
            />
            <span className="truncate max-w-full leading-tight">{label}</span>
            {isActive && (
              <span
                aria-hidden="true"
                className="nav-dot-pop w-1.5 h-1.5 rounded-full bg-[#2d2a26] absolute -bottom-1"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
