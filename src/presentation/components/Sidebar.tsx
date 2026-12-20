'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import {
  ChevronRight,
  Disc3,
  GraduationCap,
  Home,
  IdCard,
  PanelLeftOpen,
  PiggyBank,
  Pin,
  PinOff,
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

const HIDE_DELAY_MS = 280;
const EDGE_TRIGGER_PX = 14;

export function Sidebar({
  user,
  permissions,
  activeTab,
  locale,
  photoUrl,
  onSelectTab,
}: SidebarProps) {
  const t = TRANSLATIONS[locale].nav;
  const [isOpen, setIsOpen] = useState(false);
  const [isPinned, setIsPinned] = useState(false);
  const [spinClickTick, setSpinClickTick] = useState(0);
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const visible = isOpen || isPinned;

  const cancelHide = useCallback(() => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const openDrawer = useCallback(() => {
    cancelHide();
    setIsOpen(true);
  }, [cancelHide]);

  const scheduleHide = useCallback(() => {
    if (isPinned) return;
    cancelHide();
    hideTimerRef.current = setTimeout(() => {
      setIsOpen(false);
    }, HIDE_DELAY_MS);
  }, [isPinned, cancelHide]);

  useEffect(() => {
    return () => cancelHide();
  }, [cancelHide]);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (e.clientX <= EDGE_TRIGGER_PX) {
        openDrawer();
      }
    };
    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [openDrawer]);

  useEffect(() => {
    if (!visible || isPinned) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelHide();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [visible, isPinned, cancelHide]);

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
      icon: Disc3,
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
    <div className="hidden md:block">
      {/* Invisible Left-Edge Hover Trigger Zone */}
      <div
        aria-hidden="true"
        onMouseEnter={openDrawer}
        className="fixed top-0 left-0 bottom-0 w-4 z-40"
      />

      {/* Visible Left-Edge Pull Tab Handle */}
      <button
        type="button"
        aria-label={t.openDrawerAria}
        title={t.edgeHint}
        onMouseEnter={openDrawer}
        onClick={openDrawer}
        className={`fixed left-0 top-1/2 -translate-y-1/2 z-40 flex flex-col items-center gap-1 py-3 px-1.5 rounded-r-2xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128] border-2 border-l-0 border-[#142688] dark:border-[#FACC15] shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:pl-2.5 ${
          visible
            ? '-translate-x-full opacity-0 pointer-events-none'
            : 'translate-x-0 opacity-100 pointer-events-auto'
        }`}
      >
        <PanelLeftOpen className="w-4 h-4 shrink-0" />
        <span className="w-1 h-4 rounded-full bg-[#0A1128]/40" />
      </button>

      {/* Subtle Click-Outside Backdrop (when open & not pinned) */}
      <div
        aria-hidden="true"
        onClick={() => {
          cancelHide();
          setIsOpen(false);
        }}
        className={`fixed inset-0 z-40 bg-stone-950/15 dark:bg-black/35 backdrop-blur-[1px] transition-opacity duration-200 ${
          visible && !isPinned
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Edge-Triggered Drawer */}
      <aside
        onMouseEnter={openDrawer}
        onMouseLeave={scheduleHide}
        className={`fixed top-20 left-3 bottom-4 w-72 max-w-[calc(100vw-24px)] z-50 flex flex-col gap-4 overflow-y-auto overflow-x-hidden pt-3 pr-2 pb-2 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          visible
            ? 'translate-x-0 opacity-100 pointer-events-auto'
            : '-translate-x-[115%] opacity-0 pointer-events-none'
        }`}
      >
        <div className="scrap-card rounded-2xl p-4">
          <div className="washi-tape" />
          {/* Mini coding terminal window header */}
          <div className="flex items-center justify-between gap-2 mb-2.5 pb-2 border-b border-dashed border-[#142688]/25 dark:border-[#2E5BFF]/30">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]" />
              <span className="ml-1 font-mono text-[10px] font-bold text-[#142688] dark:text-[#60A5FA]">
                ~/xi-ipa
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setIsPinned((prev) => {
                  const next = !prev;
                  if (!next) setIsOpen(false);
                  return next;
                });
              }}
              aria-label={isPinned ? t.unpinSidebarTitle : t.pinSidebarTitle}
              title={isPinned ? t.unpinSidebarTitle : t.pinSidebarTitle}
              className={`p-1.5 rounded-lg border border-[#142688] dark:border-[#2E5BFF]/60 transition cursor-pointer ${
                isPinned
                  ? 'bg-[#FACC15] text-[#0A1128] shadow-[2px_2px_0px_#142688]'
                  : 'bg-[#EFF6FF] dark:bg-[#0A1128] text-[#142688] dark:text-[#93C5FD] hover:bg-[#FEF9C3] dark:hover:text-[#0A1128]'
              }`}
            >
              {isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
            </button>
          </div>

          <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600 dark:text-blue-200/80 flex items-center gap-1.5 mb-2.5 px-1">
            <Pin className="w-3.5 h-3.5 shrink-0" />
            <span>{t.menuTitle}</span>
          </p>

          <nav className="space-y-2" aria-label={t.ariaLabel}>
            {featureItems.map(({ id, label, desc, icon: Icon, iconColor }) => {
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
                    if (!isPinned) {
                      cancelHide();
                      setIsOpen(false);
                    }
                  }}
                  className={`group w-full text-left px-3.5 py-2.5 rounded-xl border-2 cursor-pointer flex items-center gap-3 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] active:scale-[0.97] active:translate-y-0.5 active:shadow-none ${
                    isActive
                      ? 'bg-[#FACC15] text-[#0A1128] border-[#142688] dark:border-[#FACC15] shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] translate-x-1 font-bold'
                      : 'bg-white dark:bg-[#0F1A36] text-[#0F172A] dark:text-[#F8FAFC] border-transparent hover:border-[#142688] dark:hover:border-[#2E5BFF] hover:translate-x-1 hover:-translate-y-0.5 hover:shadow-[3px_3px_0px_#142688] dark:hover:shadow-[3px_3px_0px_#040814]'
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-lg border-2 border-[#142688] dark:border-[#2E5BFF]/60 flex items-center justify-center shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
                      isActive
                        ? 'bg-white text-[#0A1128] -rotate-3 scale-105'
                        : 'bg-[#EFF6FF] dark:bg-[#0A1128] group-hover:-rotate-6 group-hover:scale-110'
                    }`}
                  >
                    <Icon
                      key={
                        isSpinItem ? `spin-${spinClickTick}` : `${id}-${isActive ? 'active' : 'idle'}`
                      }
                      className={`w-4 h-4 ${
                        isSpinItem && spinClickTick > 0
                          ? `animate-spin-360 ${isActive ? 'text-[#2d2a26]' : iconColor}`
                          : isActive
                            ? 'text-[#2d2a26] nav-icon-pop'
                            : iconColor
                      }`}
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
            <span className="truncate">{user?.name ?? permissions.roleLabel}</span>
          </p>
          <p className="font-note text-xs opacity-85 truncate">
            {user ? permissions.roleLabel : t.notSignedIn}
          </p>
          <p className="text-[11px] font-semibold pt-1 border-t border-[#2d2a26]/20 dark:border-sky-300/20">
            {getRoleAccessSummary(permissions, locale)}
          </p>
        </div>
      </aside>
    </div>
  );
}
