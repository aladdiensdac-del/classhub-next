'use client';

import { FormEvent, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Award,
  Crown,
  Flame,
  GraduationCap,
  Hash,
  Lock,
  Mars,
  Music2,
  Pencil,
  Search,
  Trash2,
  UserPlus,
  Users,
  Venus,
  X,
  Zap,
} from 'lucide-react';
import {
  Gender,
  Locale,
  StudentInput,
  StudentItem,
  StudentProfileMetaInput,
  StudentProgressProfile,
} from '@/domain/entities/classHub';
import { normalizeStudentKey } from '@/domain/services/formatters';
import { buildStudentTitleMap } from '@/domain/services/leagueRanking';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { StudentProfileModal } from '@/presentation/components/StudentProfileModal';
import { useProfilePhoto } from '@/presentation/hooks/useProfilePhoto';

function StudentCardBadge({ name, index }: { name: string; index: number }) {
  const { photoUrl } = useProfilePhoto(normalizeStudentKey(name));
  if (photoUrl) {
    return (
      <Image
        src={photoUrl}
        alt={name}
        width={28}
        height={28}
        unoptimized
        className="w-7 h-7 rounded-lg object-cover border border-[#142688] dark:border-[#FACC15] shrink-0 mt-0.5"
      />
    );
  }
  return (
    <span className="w-6 h-6 rounded-lg bg-[#FACC15] text-[#0A1128] border border-[#142688] text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5">
      {index + 1}
    </span>
  );
}

interface SiswaTabProps {
  students: StudentItem[];
  studentProfiles: Record<string, StudentProgressProfile>;
  currentUserId: string;
  canEdit: boolean;
  locale: Locale;
  onAddStudent: (input: StudentInput) => boolean;
  onUpdateStudent: (id: number, input: StudentInput) => boolean;
  onUpdateStudentProfileMeta: (id: number, input: StudentProfileMetaInput) => boolean;
  onDeleteStudent: (id: number) => void;
  onNotify: (message: string, variant?: 'success' | 'error') => void;
}

type GenderFilter = 'all' | Gender;

export function SiswaTab({
  students,
  studentProfiles,
  currentUserId,
  canEdit,
  locale,
  onAddStudent,
  onUpdateStudent,
  onUpdateStudentProfileMeta,
  onDeleteStudent,
  onNotify,
}: SiswaTabProps) {
  const t = TRANSLATIONS[locale].siswa;

  const titleMap = useMemo(
    () => buildStudentTitleMap(students, studentProfiles),
    [students, studentProfiles]
  );

  const [search, setSearch] = useState('');
  const [genderFilter, setGenderFilter] = useState<GenderFilter>('all');
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [nis, setNis] = useState('');
  const [gender, setGender] = useState<Gender>('L');

  const stats = useMemo(() => {
    let male = 0;
    let female = 0;
    for (const s of students) {
      if (s.gender === 'L') male += 1;
      else female += 1;
    }
    return { total: students.length, male, female };
  }, [students]);

  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return students.filter((s) => {
      if (genderFilter !== 'all' && s.gender !== genderFilter) return false;
      if (!query) return true;
      return (
        s.name.toLowerCase().includes(query) ||
        s.nis.toLowerCase().includes(query)
      );
    });
  }, [students, search, genderFilter]);

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setNis('');
    setGender('L');
    setShowForm(false);
  };

  const handleToggleAdd = () => {
    if (showForm && editingId === null) {
      resetForm();
      return;
    }
    setEditingId(null);
    setName('');
    setNis('');
    setGender('L');
    setShowForm(true);
  };

  const handleStartEdit = (student: StudentItem) => {
    setEditingId(student.id);
    setName(student.name);
    setNis(student.nis);
    setGender(student.gender);
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const payload: StudentInput = { name, nis, gender };
    const ok =
      editingId !== null
        ? onUpdateStudent(editingId, payload)
        : onAddStudent(payload);

    if (ok) {
      resetForm();
    }
  };

  const selectedStudent = useMemo(
    () => students.find((s) => s.id === selectedStudentId) ?? null,
    [students, selectedStudentId]
  );
  const selectedRankInfo = selectedStudent
    ? (titleMap[normalizeStudentKey(selectedStudent.name)] ?? null)
    : null;
  const canEditSelectedMeta = Boolean(
    selectedStudent &&
      (canEdit ||
        (Boolean(currentUserId) &&
          normalizeStudentKey(selectedStudent.name) === currentUserId))
  );

  const filterButtons: { value: GenderFilter; label: string }[] = [
    { value: 'all', label: t.filterAll },
    { value: 'L', label: t.genderMale },
    { value: 'P', label: t.genderFemale },
  ];

  return (
    <section className="tab-content space-y-7">
      {/* 3 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="sticky-yellow rounded-2xl p-5 relative sm:-rotate-1">
          <div className="washi-tape" />
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <Users className="w-4 h-4 shrink-0" />
            <span>{t.totalStudents}</span>
          </p>
          <h3 className="font-handwriting text-4xl font-bold mt-1">{stats.total}</h3>
        </div>
        <div className="sticky-blue rounded-2xl p-5 relative sm:rotate-1">
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <Mars className="w-4 h-4 shrink-0" />
            <span>{t.maleStudents}</span>
          </p>
          <h3 className="font-handwriting text-4xl font-bold mt-1">{stats.male}</h3>
        </div>
        <div className="sticky-pink rounded-2xl p-5 relative sm:-rotate-1">
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <Venus className="w-4 h-4 shrink-0" />
            <span>{t.femaleStudents}</span>
          </p>
          <h3 className="font-handwriting text-4xl font-bold mt-1">{stats.female}</h3>
        </div>
      </div>

      {/* Main Student Roster Card */}
      <div className="scrap-card rounded-2xl p-5 sm:p-6">
        <div className="washi-tape washi-tape-teal" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#ddd6fe] dark:bg-violet-950 text-[#2d2a26] dark:text-violet-100 border border-[#2d2a26] dark:border-[#e7decb]">
                <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                <span>{t.badge}</span>
              </span>
              {!canEdit && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-[#2a2723] text-stone-600 dark:text-stone-300 border border-stone-400">
                  <Lock className="w-3 h-3" />
                  <span>{t.readOnlyBadge}</span>
                </span>
              )}
            </div>
            <h2 className="font-handwriting text-3xl sm:text-4xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mt-2">
              {t.title}
            </h2>
            <p className="font-note text-sm sm:text-base text-stone-700 dark:text-stone-300">
              {t.subtitle}
            </p>
          </div>

          {canEdit && (
            <button
              type="button"
              onClick={handleToggleAdd}
              className="px-3.5 py-2 rounded-xl bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-bold text-xs sm:text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] flex items-center gap-1.5 cursor-pointer w-fit shrink-0"
            >
              <UserPlus className="w-4 h-4 shrink-0" />
              <span>{t.addStudentBtn}</span>
            </button>
          )}
        </div>

        {/* Collapsible Add / Edit Form */}
        {canEdit && showForm && (
          <form
            onSubmit={handleSubmit}
            className="mb-5 bg-[#f4efe6] dark:bg-[#171512] p-4 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb] space-y-3"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-stone-700 dark:text-stone-300">
              {editingId !== null ? t.formEditTitle : t.formAddTitle}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.namePlaceholder}
                required
                className="md:col-span-4 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <input
                type="text"
                inputMode="numeric"
                value={nis}
                onChange={(e) => setNis(e.target.value)}
                placeholder={t.nisPlaceholder}
                required
                className="md:col-span-3 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <select
                aria-label={t.genderAria}
                value={gender}
                onChange={(e) => setGender(e.target.value as Gender)}
                className="md:col-span-2 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-semibold text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer"
              >
                <option value="L">{t.genderMale}</option>
                <option value="P">{t.genderFemale}</option>
              </select>
              <div className="md:col-span-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 bg-[#bbf7d0] hover:bg-[#86efac] font-bold py-2 px-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] text-xs sm:text-sm text-[#2d2a26] cursor-pointer"
                >
                  {editingId !== null ? t.updateBtn : t.saveBtn}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  aria-label={t.cancelBtn}
                  title={t.cancelBtn}
                  className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-[#2d2a26] dark:text-[#f5f0e6] hover:bg-stone-100 dark:hover:bg-[#332c22] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-500 dark:text-stone-400 pointer-events-none" />
              <input
                type="text"
                aria-label={t.searchAria}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.searchPlaceholder}
                className="w-full pl-9 pr-9 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-500 hover:text-[#2d2a26] dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {filterButtons.map((btn) => {
                const isSelected = genderFilter === btn.value;
                return (
                  <button
                    key={btn.value}
                    type="button"
                    onClick={() => setGenderFilter(btn.value)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border-2 border-[#2d2a26] dark:border-[#e7decb] transition cursor-pointer ${
                      isSelected
                        ? 'bg-[#2d2a26] text-[#fde047] dark:bg-[#fde047] dark:text-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]'
                        : 'bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] hover:bg-stone-100 dark:hover:bg-[#332c22]'
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>

          <span className="font-note text-sm font-bold text-stone-600 dark:text-stone-400 shrink-0">
            {t.showingCount(filteredStudents.length, students.length)}
          </span>
        </div>

        {/* Student Roster Grid */}
        {students.length === 0 ? (
          <div className="p-8 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-base text-stone-600 dark:text-stone-400">
            {t.emptyList}
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-8 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-base text-stone-600 dark:text-stone-400">
            {t.noResults}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredStudents.map((student, idx) => {
              const isMale = student.gender === 'L';
              const rankInfo = titleMap[normalizeStudentKey(student.name)];
              const titleRank = rankInfo?.titleRank ?? null;
              const studentXp = rankInfo?.xp ?? 0;

              return (
                <div
                  key={student.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedStudentId(student.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedStudentId(student.id);
                    }
                  }}
                  className={`min-w-0 overflow-hidden p-3.5 rounded-xl border-2 border-[#142688] dark:border-[#2E5BFF]/50 shadow-[3px_3px_0px_#142688] dark:shadow-[3px_3px_0px_#040814] flex flex-col justify-between gap-2.5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 ${
                    titleRank === 1
                      ? 'bg-[#FEF9C3] dark:bg-[#29200E]'
                      : titleRank === 2
                        ? 'bg-[#DBEAFE] dark:bg-[#0F2747]'
                        : titleRank === 3
                          ? 'bg-[#DCFCE7] dark:bg-[#0F2B24]'
                          : 'bg-white dark:bg-[#111D3B]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <StudentCardBadge name={student.name} index={idx} />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6] truncate">
                            {student.name}
                          </h3>
                          <p className="inline-flex items-center gap-1 font-note text-xs font-bold text-stone-600 dark:text-stone-400 mt-0.5">
                            <Hash className="w-3 h-3 shrink-0" />
                            <span>
                              {t.nisLabel} {student.nis}
                            </span>
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold border border-[#2d2a26] dark:border-[#e7decb] shrink-0 ${
                          isMale
                            ? 'bg-[#bae6fd] dark:bg-sky-900 text-[#2d2a26] dark:text-sky-100'
                            : 'bg-[#fbcfe8] dark:bg-pink-900 text-[#2d2a26] dark:text-pink-100'
                        }`}
                      >
                        {isMale ? (
                          <Mars className="w-3 h-3 shrink-0" />
                        ) : (
                          <Venus className="w-3 h-3 shrink-0" />
                        )}
                        <span>{isMale ? t.genderShortMale : t.genderShortFemale}</span>
                      </span>
                    </div>

                    {/* Dynamic League Badges & XP */}
                    {(titleRank !== null || studentXp > 0 || student.favoriteSong) && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {titleRank === 1 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#FACC15] text-[#0A1128] border border-[#142688] shadow-[1px_1px_0px_#142688]">
                            <Crown className="w-3 h-3 text-amber-800 shrink-0" />
                            <span>#1 {t.titles.rank1}</span>
                          </span>
                        )}
                        {titleRank === 2 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#DBEAFE] text-[#0A1128] border border-[#142688] shadow-[1px_1px_0px_#142688]">
                            <Flame className="w-3 h-3 text-orange-600 shrink-0" />
                            <span>#2 {t.titles.rank2}</span>
                          </span>
                        )}
                        {titleRank === 3 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-[#DCFCE7] text-[#0A1128] border border-[#142688] shadow-[1px_1px_0px_#142688]">
                            <Award className="w-3 h-3 text-emerald-700 shrink-0" />
                            <span>#3 {t.titles.rank3}</span>
                          </span>
                        )}
                        {studentXp > 0 && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold bg-white dark:bg-[#0A1128] text-[#0F172A] dark:text-[#F8FAFC] border border-[#142688] dark:border-[#2E5BFF]/60">
                            <Zap className="w-3 h-3 text-amber-500 shrink-0" />
                            <span>{studentXp} XP</span>
                          </span>
                        )}
                        {student.favoriteSong && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#EFF6FF] dark:bg-[#0A1128] text-[#142688] dark:text-[#93C5FD] border border-[#142688]/40 dark:border-[#2E5BFF]/50 max-w-full">
                            <Music2 className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[130px]">{student.favoriteSong}</span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {canEdit && (
                    <div className="flex items-center justify-end gap-1.5 pt-2 border-t border-dashed border-[#142688]/25 dark:border-[#2E5BFF]/30">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleStartEdit(student);
                        }}
                        aria-label={`${t.editAria} ${student.name}`}
                        className="p-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#0A1128] border border-[#142688] dark:border-[#2E5BFF]/60 text-[#142688] dark:text-[#F8FAFC] hover:bg-[#FACC15] hover:text-[#0A1128] transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteStudent(student.id);
                        }}
                        aria-label={`${t.deleteAria} ${student.name}`}
                        className="p-1.5 rounded-lg bg-[#EFF6FF] dark:bg-[#0A1128] border border-[#142688] dark:border-[#2E5BFF]/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Interactive Student Profile ID Card Modal */}
      <StudentProfileModal
        student={selectedStudent}
        rankInfo={selectedRankInfo}
        canEditMeta={canEditSelectedMeta}
        locale={locale}
        onClose={() => setSelectedStudentId(null)}
        onSaveMeta={onUpdateStudentProfileMeta}
        onNotify={onNotify}
      />
    </section>
  );
}
