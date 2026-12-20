'use client';

import { ChangeEvent, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Camera,
  CircleCheck,
  Globe,
  IdCard,
  LoaderCircle,
  Lock,
  LogOut,
  Mail,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Trash2,
  UserCog,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  AuthUser,
  Locale,
  RolePermissions,
  ThemeMode,
} from '@/domain/entities/classHub';
import { NavSoundStyle } from '@/infrastructure/services/soundEffects';
import { getRoleAccessSummary, TRANSLATIONS } from '@/domain/services/i18n';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface AkunTabProps {
  user: AuthUser | null;
  permissions: RolePermissions;
  locale: Locale;
  theme: ThemeMode;
  mounted: boolean;
  photoUrl: string | null;
  soundMuted: boolean;
  soundStyle: NavSoundStyle;
  onChangeLocale: (next: Locale) => void;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onChangeSoundStyle: (style: NavSoundStyle) => void;
  onUploadPhoto: (file: File) => Promise<void>;
  onRemovePhoto: () => void;
  onLogout: () => void;
}

const ROLE_AVATAR_STYLE: Record<AuthUser['role'], string> = {
  ketua: 'bg-[#fde047] text-[#2d2a26]',
  bendahara: 'bg-[#bbf7d0] text-[#2d2a26]',
  sekretaris: 'bg-[#fbcfe8] text-[#2d2a26]',
  siswa: 'bg-[#bae6fd] text-[#2d2a26]',
};

export function AkunTab({
  user,
  permissions,
  locale,
  theme,
  mounted,
  photoUrl,
  soundMuted,
  soundStyle,
  onChangeLocale,
  onToggleTheme,
  onToggleMute,
  onChangeSoundStyle,
  onUploadPhoto,
  onRemovePhoto,
  onLogout,
}: AkunTabProps) {
  const t = TRANSLATIONS[locale].akun;
  const navT = TRANSLATIONS[locale].nav;
  const role = user?.role ?? 'siswa';
  const isDark = mounted && theme === 'dark';
  const isMuted = mounted && soundMuted;
  const activeSoundStyle: NavSoundStyle = mounted ? soundStyle : 'pop';

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploading) return;
    setIsUploading(true);
    try {
      await onUploadPhoto(file);
    } finally {
      setIsUploading(false);
    }
  };

  const permissionRows = [
    { label: t.permCheckPiketTasks, allowed: permissions.canCheckPiketAndTasks },
    { label: t.permSchedule, allowed: permissions.canEditScheduleAndTasks },
    { label: t.permPiketEdit, allowed: permissions.canEditAll },
    { label: t.permStudents, allowed: permissions.canEditStudents },
    { label: t.permKas, allowed: permissions.canEditKas },
    { label: t.permSpin, allowed: permissions.canEditAll },
  ];

  const languageOptions: { value: Locale; code: string; label: string }[] = [
    { value: 'id', code: 'ID', label: 'Indonesia' },
    { value: 'en', code: 'EN', label: 'English' },
  ];

  return (
    <section className="tab-content space-y-6 pb-8">
      {/* Header & Profile Overview */}
      <div className="scrap-card rounded-2xl p-5 sm:p-6">
        <div className="washi-tape" />
        <div className="pb-4 mb-5 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#bae6fd] dark:bg-sky-900 text-[#2d2a26] dark:text-sky-100 border border-[#2d2a26] dark:border-[#e7decb]">
            <UserCog className="w-3.5 h-3.5 shrink-0" />
            <span>{t.badge}</span>
          </span>
          <h2 className="font-handwriting text-3xl sm:text-4xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mt-2">
            {t.title}
          </h2>
          <p className="font-note text-base text-stone-700 dark:text-stone-300 mt-0.5">
            {t.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Active Account Card */}
          <div className="lg:col-span-6 bg-[#f4efe6] dark:bg-[#171512] rounded-2xl p-4 sm:p-5 border-2 border-[#2d2a26] dark:border-[#e7decb] space-y-4">
            <p className="text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
              <IdCard className="w-4 h-4 shrink-0" />
              <span>{t.activeAccountTitle}</span>
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div
                className={`w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] flex items-center justify-center -rotate-2 shrink-0 ${
                  photoUrl ? 'bg-white dark:bg-[#24211d]' : ROLE_AVATAR_STYLE[role]
                }`}
              >
                {photoUrl ? (
                  <Image
                    src={photoUrl}
                    alt={t.photoAlt}
                    width={80}
                    height={80}
                    unoptimized
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <RoleIcon role={role} className="w-9 h-9" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase text-stone-500 dark:text-stone-400">
                  {t.roleLabel}
                </p>
                <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] leading-tight truncate">
                  {user?.name ?? permissions.roleLabel}
                </h3>
                <p className="text-xs font-bold text-stone-600 dark:text-stone-300">
                  {permissions.roleLabel}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isUploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] text-xs font-bold border border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                  >
                    {isUploading ? (
                      <LoaderCircle className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Camera className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      {isUploading
                        ? t.uploadingPhoto
                        : photoUrl
                          ? t.changePhotoBtn
                          : t.uploadPhotoBtn}
                    </span>
                  </button>
                  {photoUrl && (
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={onRemovePhoto}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#24211d] hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-bold border border-[#2d2a26] dark:border-[#e7decb] inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.removePhotoBtn}</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-1.5">
                  {t.photoHint}
                </p>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t-2 border-dashed border-stone-300 dark:border-stone-700">
              <div className="flex items-center gap-2 text-sm text-[#2d2a26] dark:text-[#f5f0e6]">
                <Mail className="w-4 h-4 shrink-0 text-stone-600 dark:text-stone-400" />
                <div className="min-w-0">
                  <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 block">
                    {t.emailLabel}
                  </span>
                  <span className="font-note text-base font-bold truncate block">
                    {user?.email ?? navT.notSignedIn}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm text-[#2d2a26] dark:text-[#f5f0e6]">
                <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
                <div>
                  <span className="text-[11px] font-bold text-stone-500 dark:text-stone-400 block">
                    {t.accessLevelLabel}
                  </span>
                  <span className="font-note text-base font-bold">
                    {getRoleAccessSummary(permissions, locale)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Permissions Breakdown */}
          <div className="lg:col-span-6 bg-[#f4efe6] dark:bg-[#171512] rounded-2xl p-4 sm:p-5 border-2 border-[#2d2a26] dark:border-[#e7decb] space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wider text-stone-600 dark:text-stone-400 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 shrink-0" />
              <span>{t.permissionsTitle}</span>
            </p>
            <div className="space-y-2.5">
              {permissionRows.map((row) => (
                <div
                  key={row.label}
                  className="p-3 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2"
                >
                  <span className="text-xs sm:text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6] min-w-0">
                    {row.label}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-[#2d2a26] dark:border-[#e7decb] shrink-0 ${
                      row.allowed
                        ? 'bg-[#bbf7d0] dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100'
                        : 'bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300'
                    }`}
                  >
                    {row.allowed ? (
                      <CircleCheck className="w-3 h-3 shrink-0" />
                    ) : (
                      <Lock className="w-3 h-3 shrink-0" />
                    )}
                    <span>{row.allowed ? t.permAllowed : t.permReadOnly}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Compact 3-Column Settings Grid: Bahasa | Tema | Suara */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Column 1: Language (Blue Washi Tape) */}
        <div className="min-w-0 sticky-blue rounded-2xl p-4 sm:p-5 relative flex flex-col justify-between gap-4">
          <div className="washi-tape washi-tape-teal" />
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-handwriting text-2xl font-bold flex items-center gap-2 min-w-0">
              <Globe className="w-5 h-5 shrink-0" />
              <span className="truncate">{t.languageTitle}</span>
            </h3>
            <span className="font-mono text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-white/85 dark:bg-[#0A1128] text-[#142688] dark:text-[#93C5FD] border border-[#142688] dark:border-[#38BDF8]/60 shrink-0">
              {locale.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-white/75 dark:bg-[#0A1128]/70 border-2 border-[#142688] dark:border-[#38BDF8]/50">
            {languageOptions.map((opt) => {
              const isSelected = locale === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onChangeLocale(opt.value)}
                  className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    isSelected
                      ? 'bg-[#FACC15] text-[#0A1128] border-2 border-[#142688] shadow-[2px_2px_0px_#142688]'
                      : 'text-[#0F172A] dark:text-[#E2E8F0] border-2 border-transparent hover:bg-white/70 dark:hover:bg-[#111D3B]'
                  }`}
                >
                  <span>{opt.code}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Column 2: Theme (Yellow Washi Tape) */}
        <div className="min-w-0 sticky-yellow rounded-2xl p-4 sm:p-5 relative flex flex-col justify-between gap-4">
          <div className="washi-tape" />
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-handwriting text-2xl font-bold flex items-center gap-2 min-w-0">
              <Palette className="w-5 h-5 shrink-0" />
              <span className="truncate">{t.themeTitle}</span>
            </h3>
            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-md bg-white/85 dark:bg-[#0A1128] text-[#0F172A] dark:text-[#FEF08A] border border-[#142688] dark:border-[#FACC15]/60 shrink-0">
              {isDark ? t.darkMode : t.lightMode}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-xl bg-white/75 dark:bg-[#0A1128]/70 border-2 border-[#142688] dark:border-[#FACC15]/50">
            <button
              type="button"
              onClick={() => {
                if (isDark) onToggleTheme();
              }}
              className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                !isDark
                  ? 'bg-[#FACC15] text-[#0A1128] border-2 border-[#142688] shadow-[2px_2px_0px_#142688]'
                  : 'text-[#0F172A] dark:text-[#E2E8F0] border-2 border-transparent hover:bg-white/70 dark:hover:bg-[#111D3B]'
              }`}
            >
              <Sun className="w-4 h-4 shrink-0" />
              <span className="truncate">{locale === 'en' ? 'Light' : 'Terang'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (!isDark) onToggleTheme();
              }}
              className={`py-2.5 px-2 rounded-lg text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                isDark
                  ? 'bg-[#FACC15] text-[#0A1128] border-2 border-[#142688] shadow-[2px_2px_0px_#040814]'
                  : 'text-[#0F172A] dark:text-[#E2E8F0] border-2 border-transparent hover:bg-white/70 dark:hover:bg-[#111D3B]'
              }`}
            >
              <Moon className="w-4 h-4 shrink-0" />
              <span className="truncate">{locale === 'en' ? 'Dark' : 'Gelap'}</span>
            </button>
          </div>
        </div>

        {/* Column 3: Navigation Sound (Green Washi Tape) */}
        <div className="min-w-0 sticky-green rounded-2xl p-4 sm:p-5 relative flex flex-col justify-between gap-3">
          <div className="washi-tape washi-tape-green" />
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-handwriting text-2xl font-bold flex items-center gap-2 min-w-0">
              {isMuted ? (
                <VolumeX className="w-5 h-5 shrink-0 text-rose-700 dark:text-rose-300" />
              ) : (
                <Volume2 className="w-5 h-5 shrink-0" />
              )}
              <span className="truncate">{t.soundTitle}</span>
            </h3>
          </div>

          <div className="space-y-2">
            {/* Primary Mute / Unmute Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              className={`w-full py-2 px-3 rounded-xl font-extrabold text-xs sm:text-sm border-2 border-[#142688] dark:border-[#4ADE80]/60 shadow-[2px_2px_0px_#142688] dark:shadow-[2px_2px_0px_#040814] inline-flex items-center justify-center gap-2 transition cursor-pointer ${
                isMuted
                  ? 'bg-rose-100 dark:bg-rose-950 text-rose-900 dark:text-rose-200'
                  : 'bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128]'
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" />
                  <span>{t.soundMutedLabel}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" />
                  <span>{t.soundOnLabel}</span>
                </>
              )}
            </button>

            {/* Compact Pop | Click Picker (dims & disables when muted) */}
            <div
              aria-disabled={isMuted}
              className={`grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/75 dark:bg-[#0A1128]/70 border-2 border-[#142688] dark:border-[#4ADE80]/50 transition-opacity ${
                isMuted ? 'opacity-50 pointer-events-none' : 'opacity-100'
              }`}
            >
              {(
                [
                  { id: 'pop', label: t.soundPopLabel },
                  { id: 'click', label: t.soundClickLabel },
                ] as const
              ).map((opt) => {
                const selected = activeSoundStyle === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={isMuted}
                    onClick={() => onChangeSoundStyle(opt.id)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                      selected
                        ? 'bg-[#FACC15] text-[#0A1128] border border-[#142688] shadow-[1px_1px_0px_#142688]'
                        : 'text-[#0F172A] dark:text-[#E2E8F0] hover:bg-white/70 dark:hover:bg-[#111D3B]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Session & Logout */}
      <div className="sticky-pink rounded-2xl p-5 sm:p-6 relative">
        <div className="washi-tape washi-tape-pink" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-handwriting text-2xl sm:text-3xl font-bold flex items-center gap-2">
              <LogOut className="w-5 h-5 shrink-0" />
              <span>{t.sessionTitle}</span>
            </h3>
            <p className="font-note text-sm sm:text-base opacity-90 max-w-2xl">
              {t.sessionDesc}
            </p>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] flex items-center justify-center gap-2 transition cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{t.logoutBtn}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
