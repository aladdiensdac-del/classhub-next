'use client';

import { Dices, Home, PiggyBank } from 'lucide-react';
import { TabId } from '@/domain/entities/classHub';

interface MobileNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
}

const MOBILE_ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'kas', label: 'Kas', icon: PiggyBank },
  { id: 'kelompok', label: 'Spin', icon: Dices },
];

export function MobileNav({ activeTab, onSelectTab }: MobileNavProps) {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 bg-[#fffdf9] dark:bg-[#1e1c19] border-t-2 border-[#2d2a26] dark:border-[#e7decb] px-2 py-2 flex justify-around items-center z-40">
      {MOBILE_ITEMS.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onSelectTab(id)}
            className={`flex flex-col items-center gap-0.5 text-[11px] px-4 py-1 rounded-xl transition cursor-pointer ${
              isActive
                ? 'bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] font-bold shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]'
                : 'text-stone-700 dark:text-stone-300 font-semibold border-2 border-transparent'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
