'use client';

import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Camera,
  Check,
  Crown,
  Disc3,
  Flame,
  GraduationCap,
  Hash,
  LoaderCircle,
  Lock,
  Mars,
  Music2,
  Pencil,
  Quote,
  Trash2,
  Trophy,
  Venus,
  X,
  Zap,
} from 'lucide-react';
import {
  Locale,
  StudentItem,
  StudentProfileMetaInput,
} from '@/domain/entities/classHub';
import { normalizeStudentKey } from '@/domain/services/formatters';
import { StudentTitleInfo } from '@/domain/services/leagueRanking';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { useProfilePhoto } from '@/presentation/hooks/useProfilePhoto';

interface StudentProfileModalProps {
  student: StudentItem | null;
  rankInfo: StudentTitleInfo | null;
  canEditMeta: boolean;
  locale: Locale;
  onClose: () => void;
  onSaveMeta: (id: number, input: StudentProfileMetaInput) => boolean;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function StudentProfileModal({
  student,
  rankInfo,
  canEditMeta,
  locale,
  onClose,
  onSaveMeta,
  onNotify,
}: StudentProfileModalProps) {
  const t = TRANSLATIONS[locale].siswa;
  const akunT = TRANSLATIONS[locale].akun;
  const pm = t.profileModal;

  const studentKey = student ? normalizeStudentKey(student.name) : null;
  const { photoUrl, uploadPhoto, removePhoto } = useProfilePhoto(studentKey);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [songDraft, setSongDraft] = useState('');

  const handlePhotoFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || isUploadingPhoto) return;
    setIsUploadingPhoto(true);
    try {
      const res = await uploadPhoto(file, locale);
      onNotify(res.message, res.ok ? 'success' : 'error');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleRemoveStudentPhoto = () => {
    const res = removePhoto(locale);
    onNotify(res.message, res.ok ? 'success' : 'error');
  };

  useEffect(() => {
    if (!student) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsEditing(false);
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [student, onClose]);

  const handleClose = () => {
    setIsEditing(false);
    onClose();
  };

  const handleStartEdit = () => {
    if (!student) return;
    setBioDraft(student.bio ?? '');
    setSongDraft(student.favoriteSong ?? '');
    setIsEditing(true);
  };

  const handleSubmitMeta = (e: FormEvent) => {
    e.preventDefault();
    if (!student) return;
    if (onSaveMeta(student.id, { bio: bioDraft, favoriteSong: songDraft })) {
      setIsEditing(false);
    }
  };

  const xp = rankInfo?.xp ?? 0;
  const streak = rankInfo?.streak ?? 0;
  const rank = rankInfo?.rank ?? null;
  const titleRank = rankInfo?.titleRank ?? null;

  const isMale = student?.gender === 'L';
  const hasSong = Boolean(student?.favoriteSong?.trim());

  const trophies = [
    {
      id: 'leagueChamp',
      icon: Trophy,
      label: pm.trophies.leagueChamp.label,
      hint: pm.trophies.leagueChamp.hint,
      unlocked: titleRank !== null,
      accentClass: 'bg-[#FEF9C3] dark:bg-[#29200E] text-amber-800 dark:text-amber-300',
    },
    {
      id: 'consistent',
      icon: Flame,
      label: pm.trophies.consistent.label,
      hint: pm.trophies.consistent.hint,
      unlocked: streak >= 1,
      accentClass: 'bg-[#FFE4E6] dark:bg-[#2A1424] text-rose-700 dark:text-rose-300',
    },
    {
      id: 'xpFighter',
      icon: Zap,
      label: pm.trophies.xpFighter.label,
      hint: pm.trophies.xpFighter.hint,
      unlocked: xp >= 50,
      accentClass: 'bg-[#DBEAFE] dark:bg-[#0F2747] text-[#142688] dark:text-[#38BDF8]',
    },
    {
      id: 'citizen',
      icon: GraduationCap,
      label: pm.trophies.citizen.label,
      hint: pm.trophies.citizen.hint,
      unlocked: true,
      accentClass: 'bg-[#DCFCE7] dark:bg-[#0F2B24] text-emerald-800 dark:text-emerald-300',
    },
  ];

  return (
    <AnimatePresence>
      {student && (
        <motion.div
          key="student-profile-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={handleClose}
          className="fixed inset-0 z-50 bg-[#0A1128]/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            key={`student-profile-${student.id}`}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 16 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={student.name}
            className="scrap-card rounded-2xl max-w-md w-full p-5 sm:p-6 relative my-auto space-y-4"
          >
            <div className="washi-tape" />

            {/* Top ID Card Strip & Close Button */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b-2 border-dashed border-[#142688]/25 dark:border-[#2E5BFF]/35">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FACC15] border border-[#142688] shrink-0" />
                <span className="font-mono text-[11px] font-extrabold tracking-wider text-[#142688] dark:text-[#60A5FA] truncate">
                  {pm.idCardHeader}
                </span>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label={pm.closeAria}
                className="p-1.5 rounded-xl bg-[#EFF6FF] dark:bg-[#0A1128] text-[#142688] dark:text-[#F8FAFC] border-2 border-[#142688] dark:border-[#2E5BFF]/60 hover:bg-[#FACC15] hover:text-[#0A1128] transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Header (Polaroid / ID Card Style) */}
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0">
                <div
                  className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl border-2 border-[#142688] dark:border-[#FACC15] shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] flex items-center justify-center overflow-hidden -rotate-2 font-handwriting text-2xl sm:text-3xl font-bold ${
                    photoUrl
                      ? 'bg-white dark:bg-[#0A1128]'
                      : isMale
                        ? 'bg-[#DBEAFE] dark:bg-[#0F2747] text-[#142688] dark:text-[#BAE6FD]'
                        : 'bg-[#FFE4E6] dark:bg-[#2A1424] text-rose-800 dark:text-[#FECDD3]'
                  }`}
                >
                  {photoUrl ? (
                    <Image
                      src={photoUrl}
                      alt={student.name}
                      width={80}
                      height={80}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(student.name)
                  )}
                </div>

                {canEditMeta && (
                  <>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoFileChange}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={isUploadingPhoto}
                      onClick={() => fileInputRef.current?.click()}
                      aria-label={photoUrl ? akunT.changePhotoBtn : akunT.uploadPhotoBtn}
                      title={photoUrl ? akunT.changePhotoBtn : akunT.uploadPhotoBtn}
                      className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128] border-2 border-[#142688] shadow-[2px_2px_0px_#142688] flex items-center justify-center cursor-pointer transition disabled:opacity-60"
                    >
                      {isUploadingPhoto ? (
                        <LoaderCircle className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Camera className="w-3.5 h-3.5" />
                      )}
                    </button>
                    {photoUrl && (
                      <button
                        type="button"
                        disabled={isUploadingPhoto}
                        onClick={handleRemoveStudentPhoto}
                        aria-label={akunT.removePhotoBtn}
                        title={akunT.removePhotoBtn}
                        className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-lg bg-white dark:bg-[#111D3B] hover:bg-rose-100 dark:hover:bg-rose-950 text-rose-600 dark:text-rose-300 border border-[#142688] dark:border-[#2E5BFF] flex items-center justify-center cursor-pointer transition disabled:opacity-60"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#0F172A] dark:text-[#F8FAFC] leading-tight break-words">
                  {student.name}
                </h3>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#F8FAFC] dark:bg-[#0A1128] text-slate-700 dark:text-slate-300 border border-[#142688]/40 dark:border-[#2E5BFF]/50 font-mono text-[11px] font-bold">
                    <Hash className="w-3 h-3 shrink-0" />
                    <span>
                      {t.nisLabel} {student.nis}
                    </span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-[#142688] dark:border-[#2E5BFF]/60 ${
                      isMale
                        ? 'bg-[#DBEAFE] dark:bg-[#0F2747] text-[#0F172A] dark:text-[#BAE6FD]'
                        : 'bg-[#FFE4E6] dark:bg-[#2A1424] text-[#0F172A] dark:text-[#FECDD3]'
                    }`}
                  >
                    {isMale ? (
                      <Mars className="w-3 h-3 shrink-0" />
                    ) : (
                      <Venus className="w-3 h-3 shrink-0" />
                    )}
                    <span>{isMale ? t.genderMale : t.genderFemale}</span>
                  </span>
                </div>

                {/* Dynamic Title Badge */}
                {titleRank !== null && (
                  <div className="pt-0.5">
                    {titleRank === 1 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#FACC15] text-[#0A1128] border border-[#142688] shadow-[2px_2px_0px_#142688]">
                        <Crown className="w-3.5 h-3.5 text-amber-800 shrink-0" />
                        <span>#1 {t.titles.rank1}</span>
                      </span>
                    )}
                    {titleRank === 2 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#DBEAFE] text-[#0A1128] border border-[#142688] shadow-[2px_2px_0px_#142688]">
                        <Flame className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                        <span>#2 {t.titles.rank2}</span>
                      </span>
                    )}
                    {titleRank === 3 && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-[#DCFCE7] text-[#0A1128] border border-[#142688] shadow-[2px_2px_0px_#142688]">
                        <Award className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>#3 {t.titles.rank3}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bio / Motto Box */}
            <div className="rounded-xl p-3 bg-[#F8FAFC] dark:bg-[#0A1128]/70 border-2 border-dashed border-[#142688]/35 dark:border-[#2E5BFF]/40">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#142688] dark:text-[#60A5FA] flex items-center gap-1">
                  <Quote className="w-3 h-3 shrink-0" />
                  <span>{pm.bioLabel}</span>
                </span>
                {canEditMeta && !isEditing && (
                  <button
                    type="button"
                    onClick={handleStartEdit}
                    className="px-2 py-0.5 rounded-lg bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128] border border-[#142688] text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Pencil className="w-3 h-3 shrink-0" />
                    <span>{pm.editBioBtn}</span>
                  </button>
                )}
              </div>
              <p
                className={`font-note text-sm font-semibold break-words ${
                  student.bio
                    ? 'text-[#0F172A] dark:text-[#F8FAFC]'
                    : 'text-slate-500 dark:text-slate-400 italic'
                }`}
              >
                {student.bio ? `"${student.bio}"` : pm.bioPlaceholder}
              </p>
            </div>

            {/* Inline Edit Form for Bio & Favorite Song */}
            <AnimatePresence initial={false}>
              {canEditMeta && isEditing && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  onSubmit={handleSubmitMeta}
                  className="overflow-hidden"
                >
                  <div className="rounded-xl p-3.5 bg-[#EFF6FF] dark:bg-[#0A1128] border-2 border-[#142688] dark:border-[#2E5BFF] space-y-2.5">
                    <div>
                      <label className="block text-[11px] font-extrabold text-[#142688] dark:text-[#93C5FD] mb-1">
                        {pm.bioLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={120}
                        value={bioDraft}
                        onChange={(e) => setBioDraft(e.target.value)}
                        placeholder={pm.bioInputPlaceholder}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111D3B] border-2 border-[#142688] dark:border-[#2E5BFF]/60 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-extrabold text-[#142688] dark:text-[#93C5FD] mb-1">
                        {pm.anthemLabel}
                      </label>
                      <input
                        type="text"
                        maxLength={80}
                        value={songDraft}
                        onChange={(e) => setSongDraft(e.target.value)}
                        placeholder={pm.anthemInputPlaceholder}
                        className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#111D3B] border-2 border-[#142688] dark:border-[#2E5BFF]/60 text-xs sm:text-sm text-[#0F172A] dark:text-[#F8FAFC] placeholder:text-slate-400"
                      />
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#111D3B] text-[#0F172A] dark:text-[#F8FAFC] border-2 border-[#142688] dark:border-[#2E5BFF]/60 text-xs font-bold cursor-pointer"
                      >
                        {pm.cancelBtn}
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-xl bg-[#FACC15] hover:bg-[#EAB308] text-[#0A1128] border-2 border-[#142688] shadow-[2px_2px_0px_#142688] text-xs font-extrabold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{pm.saveBtn}</span>
                      </button>
                    </div>
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Gamification Stats (3 compact boxes) */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="sticky-blue rounded-xl p-2.5 text-center">
                <Zap className="w-4 h-4 mx-auto mb-0.5 text-[#142688] dark:text-[#38BDF8]" />
                <p className="text-[10px] font-extrabold uppercase opacity-80">{pm.statsXp}</p>
                <p className="font-handwriting text-xl sm:text-2xl font-bold leading-tight">
                  {xp} XP
                </p>
              </div>
              <div className="sticky-yellow rounded-xl p-2.5 text-center">
                <Flame className="w-4 h-4 mx-auto mb-0.5 text-orange-600 dark:text-[#FACC15]" />
                <p className="text-[10px] font-extrabold uppercase opacity-80">{pm.statsStreak}</p>
                <p className="font-handwriting text-xl sm:text-2xl font-bold leading-tight">
                  {pm.statsStreakDays(streak)}
                </p>
              </div>
              <div className="sticky-pink rounded-xl p-2.5 text-center">
                <Trophy className="w-4 h-4 mx-auto mb-0.5 text-rose-700 dark:text-[#F43F5E]" />
                <p className="text-[10px] font-extrabold uppercase opacity-80">{pm.statsRank}</p>
                <p className="font-handwriting text-xl sm:text-2xl font-bold leading-tight">
                  {rank ? `#${rank}` : '-'}
                </p>
              </div>
            </div>

            {/* Spotify Anthem / Favorite Song Mini Player */}
            <div className="rounded-xl p-3 bg-[#142688] dark:bg-[#0A1128] text-white border-2 border-[#142688] dark:border-[#2E5BFF] shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full bg-[#0A1128] dark:bg-[#111D3B] border-2 border-[#FACC15] flex items-center justify-center shrink-0 ${
                  hasSong ? 'animate-[spin_6s_linear_infinite]' : 'opacity-65'
                }`}
              >
                <Disc3 className="w-5 h-5 text-[#FACC15]" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#93C5FD] flex items-center gap-1">
                  <Music2 className="w-3 h-3 shrink-0 text-[#FACC15]" />
                  <span>{hasSong ? pm.anthemPlaying : pm.anthemLabel}</span>
                </p>
                <p
                  className={`text-xs sm:text-sm font-bold truncate mt-0.5 ${
                    hasSong ? 'text-white' : 'text-blue-200/75 italic'
                  }`}
                >
                  {hasSong ? student.favoriteSong : pm.anthemEmpty}
                </p>
              </div>
            </div>

            {/* Trophy Case (4 Achievements) */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#142688] dark:text-[#60A5FA] flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>{pm.trophyTitle}</span>
              </p>
              <div className="grid grid-cols-2 gap-2">
                {trophies.map((tr) => {
                  const Icon = tr.icon;
                  return (
                    <div
                      key={tr.id}
                      title={tr.hint}
                      className={`rounded-xl p-2.5 border-2 border-[#142688] dark:border-[#2E5BFF]/50 flex items-center gap-2 transition ${
                        tr.unlocked
                          ? `${tr.accentClass} shadow-[2px_2px_0px_#142688] dark:shadow-[2px_2px_0px_#040814]`
                          : 'bg-slate-100 dark:bg-[#0A1128]/50 text-slate-500 dark:text-slate-400 opacity-40 grayscale'
                      }`}
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/85 dark:bg-[#111D3B] border border-[#142688]/50 flex items-center justify-center shrink-0">
                        {tr.unlocked ? (
                          <Icon className="w-4 h-4 shrink-0" />
                        ) : (
                          <Lock className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold leading-tight truncate">
                          {tr.label}
                        </p>
                        <p className="font-note text-[11px] leading-tight opacity-85 truncate">
                          {tr.unlocked ? tr.hint : pm.lockedHint}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
