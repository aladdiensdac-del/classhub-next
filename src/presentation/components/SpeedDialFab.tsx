'use client';

import { useEffect, useState } from 'react';
import {
  Brain,
  Disc3,
  GraduationCap,
  Home,
  PiggyBank,
  Plus,
  Timer,
} from 'lucide-react';
import { Locale, TabId } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface SpeedDialFabProps {
  activeTab: TabId;
  locale: Locale;
  countdownBadge?: string | null;
  latihanBadge?: string | null;
  onSelectTab: (tab: TabId) => void;
  onOpenCountdown: () => void;
  onNavSound?: () => void;
}

interface SpeedDialAction {
  id: string;
  label: string;
  badge?: string | null;
  icon: typeof Home;
  bgClass: string;
  isCurrent?: boolean;
  onClick: () => void;
}

export function SpeedDialFab({
  activeTab,
  locale,
  countdownBadge,
  latihanBadge,
  onSelectTab,
  onOpenCountdown,
  onNavSound,
}: SpeedDialFabProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [spinClickTick, setSpinClickTick] = useState(0);
  const t = TRANSLATIONS[locale].speedDial;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const actions: SpeedDialAction[] = [
    {
      id: 'latihan',
      label: t.goLatihan,
      badge: latihanBadge,
      icon: Brain,
      bgClass: 'bg-[#fbcfe8] hover:bg-[#f9a8d4] text-[#2d2a26]',
      isCurrent: activeTab === 'latihan',
      onClick: () => {
        onSelectTab('latihan');
        setIsOpen(false);
      },
    },
    {
      id: 'countdown',
      label: t.openCountdown,
      badge: countdownBadge,
      icon: Timer,
      bgClass: 'bg-[#fde68a] hover:bg-[#fcd34d] text-[#2d2a26]',
      onClick: () => {
        onNavSound?.();
        onOpenCountdown();
        setIsOpen(false);
      },
    },
    {
      id: 'siswa',
      label: t.goSiswa,
      icon: GraduationCap,
      bgClass: 'bg-[#ddd6fe] hover:bg-[#c4b5fd] text-[#2d2a26]',
      isCurrent: activeTab === 'siswa',
      onClick: () => {
        onSelectTab('siswa');
        setIsOpen(false);
      },
    },
    {
      id: 'kelompok',
      label: t.goSpin,
      icon: Disc3,
      bgClass: 'bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#2d2a26]',
      isCurrent: activeTab === 'kelompok',
      onClick: () => {
        setSpinClickTick((prev) => prev + 1);
        onSelectTab('kelompok');
        setIsOpen(false);
      },
    },
    {
      id: 'kas',
      label: t.goKas,
      icon: PiggyBank,
      bgClass: 'bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26]',
      isCurrent: activeTab === 'kas',
      onClick: () => {
        onSelectTab('kas');
        setIsOpen(false);
      },
    },
    {
      id: 'beranda',
      label: t.goHome,
      icon: Home,
      bgClass: 'bg-[#fef08a] hover:bg-[#fde047] text-[#2d2a26]',
      isCurrent: activeTab === 'beranda',
      onClick: () => {
        onSelectTab('beranda');
        setIsOpen(false);
      },
    },
  ];

  return (
    <>
      {/* Subtle click-outside backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-stone-950/20 dark:bg-black/40 backdrop-blur-[1.5px] transition-opacity duration-200 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex flex-col items-end gap-2.5 max-w-[calc(100vw-32px)]">
        {/* Speed Dial Action Items */}
        <div
          role="menu"
          aria-label={t.menuAria}
          className={`flex flex-col items-end gap-2.5 mb-1 ${
            isOpen ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          {actions.map((action, index) => {
            const Icon = action.icon;
            const reverseIndex = actions.length - 1 - index;
            const delayMs = isOpen ? reverseIndex * 42 : index * 24;

            return (
              <div
                key={action.id}
                role="none"
                style={{ transitionDelay: `${delayMs}ms` }}
                className={`flex items-center justify-end transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                  isOpen
                    ? 'opacity-100 translate-y-0 scale-100'
                    : 'opacity-0 translate-y-5 scale-75'
                }`}
              >
                <button
                  type="button"
                  role="menuitem"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={action.onClick}
                  className="group flex items-center gap-2.5 cursor-pointer focus:outline-none"
                >
                  <span
                    className={`inline-flex items-center gap-1.5 whitespace-nowrap px-3 py-1.5 rounded-xl font-note text-sm font-bold border-2 border-[#142688] dark:border-[#2E5BFF]/60 shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] transition-transform duration-200 group-hover:-translate-x-1 ${
                      action.isCurrent
                        ? 'bg-[#FACC15] text-[#0A1128] dark:border-[#FACC15]'
                        : 'bg-white dark:bg-[#111D3B] text-[#0F172A] dark:text-[#F8FAFC]'
                    }`}
                  >
                    <span>{action.label}</span>
                    {action.badge && (
                      <span className="px-1.5 py-0.5 rounded-md bg-[#FACC15] text-[#0A1128] border border-[#142688] text-[10px] font-extrabold leading-none">
                        {action.badge}
                      </span>
                    )}
                  </span>
                  <span
                    className={`w-11 h-11 rounded-2xl border-2 border-[#142688] dark:border-[#2E5BFF]/60 shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] flex items-center justify-center shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 group-hover:-rotate-6 group-active:scale-95 ${action.bgClass}`}
                  >
                    <Icon
                      key={action.id === 'kelompok' ? `fab-spin-${spinClickTick}` : action.id}
                      className={`w-5 h-5 ${
                        action.id === 'kelompok' && spinClickTick > 0 ? 'animate-spin-360' : ''
                      }`}
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Main Floating Action Button */}
        <div className="relative">
          {!isOpen && (
            <span
              aria-hidden="true"
              className="fab-ring-pulse absolute inset-0 rounded-2xl bg-[#FACC15] pointer-events-none"
            />
          )}
          <button
            type="button"
            aria-expanded={isOpen}
            aria-haspopup="menu"
            aria-label={isOpen ? t.closeAria : t.openAria}
            onClick={() => {
              onNavSound?.();
              setIsOpen((prev) => !prev);
            }}
            className={`relative w-14 h-14 rounded-2xl border-2 border-[#142688] dark:border-[#FACC15] shadow-[4px_4px_0px_#142688] dark:shadow-[4px_4px_0px_#040814] flex items-center justify-center cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:-translate-y-1 hover:shadow-[6px_6px_0px_#142688] dark:hover:shadow-[6px_6px_0px_#040814] active:translate-y-0.5 active:scale-95 ${
              isOpen
                ? 'bg-[#FFE4E6] text-[#0A1128] rotate-0'
                : 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128]'
            }`}
          >
            <Plus
              className={`w-7 h-7 stroke-[2.5] transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                isOpen ? 'rotate-[135deg]' : 'rotate-0'
              }`}
            />
          </button>
        </div>
      </div>
    </>
  );
}
