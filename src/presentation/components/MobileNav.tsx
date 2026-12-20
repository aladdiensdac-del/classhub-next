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
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#FFFFFF]/95 dark:bg-[#111D3B]/95 backdrop-blur-sm border-t-2 border-[#142688] dark:border-[#2E5BFF]/40 px-1.5 py-2 flex justify-around items-center gap-1 z-40">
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
                ? 'bg-[#FACC15] text-[#0A1128] border-2 border-[#142688] dark:border-[#FACC15] font-bold -translate-y-1.5 scale-105 shadow-[2px_3px_0px_#142688] dark:shadow-[2px_3px_0px_#040814]'
                : 'text-slate-700 dark:text-slate-300 font-semibold border-2 border-transparent hover:bg-[#EFF6FF] dark:hover:bg-[#182952] hover:-translate-y-0.5'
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
                className="nav-dot-pop w-1.5 h-1.5 rounded-full bg-[#142688] dark:bg-[#0A1128] absolute -bottom-1"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
