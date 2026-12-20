'use client';

import { FormEvent, useState } from 'react';
import { Globe, LockKeyhole, Sparkles, UserCheck, Users } from 'lucide-react';
import { Locale, StudentItem, UserRole } from '@/domain/entities/classHub';
import { parseLoginIdentity } from '@/domain/services/formatters';
import { getRoleLabel, TRANSLATIONS } from '@/domain/services/i18n';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface AuthModalProps {
  isOpen: boolean;
  locale: Locale;
  students: StudentItem[];
  onChangeLocale: (next: Locale) => void;
  onLogin: (rawInput: string) => boolean;
}

const ROLE_SUFFIX_CHIPS: { role: UserRole; suffixId: string; suffixEn: string }[] = [
  { role: 'ketua', suffixId: 'Ketua Kelas', suffixEn: 'Ketua Kelas' },
  { role: 'bendahara', suffixId: 'Bendahara', suffixEn: 'Bendahara' },
  { role: 'sekretaris', suffixId: 'Sekretaris', suffixEn: 'Sekretaris' },
];

const ROLE_PREVIEW_STYLE: Record<UserRole, string> = {
  ketua: 'bg-[#fde047] text-[#2d2a26]',
  bendahara: 'bg-[#bbf7d0] text-[#2d2a26]',
  sekretaris: 'bg-[#fbcfe8] text-[#2d2a26]',
  siswa: 'bg-[#bae6fd] text-[#2d2a26]',
};

export function AuthModal({
  isOpen,
  locale,
  students,
  onChangeLocale,
  onLogin,
}: AuthModalProps) {
  const [nameInput, setNameInput] = useState('');

  if (!isOpen) return null;

  const t = TRANSLATIONS[locale].auth;
  const parsedPreview = parseLoginIdentity(nameInput);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onLogin(nameInput)) {
      setNameInput('');
    }
  };

  const handleAppendRole = (roleLabel: string) => {
    const baseName = parsedPreview?.name ?? nameInput.trim();
    if (!baseName) {
      const sampleName = students[0]?.name ?? 'Qolbii';
      setNameInput(`${sampleName} - ${roleLabel}`);
      return;
    }
    setNameInput(`${baseName} - ${roleLabel}`);
  };

  const handlePickStudent = (studentName: string) => {
    if (parsedPreview && parsedPreview.role !== 'siswa') {
      const suffix =
        parsedPreview.role === 'ketua'
          ? 'Ketua Kelas'
          : parsedPreview.role === 'bendahara'
            ? 'Bendahara'
            : 'Sekretaris';
      setNameInput(`${studentName} - ${suffix}`);
    } else {
      setNameInput(studentName);
    }
  };

  const quickStudents = students.slice(0, 6);

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="scrap-card rounded-2xl max-w-md w-full p-5 sm:p-6 relative my-auto">
        <div className="washi-tape" />

        <div className="flex justify-end mb-1">
          <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-[#f4efe6] dark:bg-[#24211d] border border-[#2d2a26] dark:border-[#e7decb]">
            <Globe className="w-3.5 h-3.5 ml-1.5 text-stone-600 dark:text-stone-400" />
            <button
              type="button"
              onClick={() => onChangeLocale('id')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                locale === 'id'
                  ? 'bg-[#fde047] text-[#2d2a26]'
                  : 'text-stone-600 dark:text-stone-300 hover:text-[#2d2a26] dark:hover:text-white'
              }`}
            >
              ID
            </button>
            <button
              type="button"
              onClick={() => onChangeLocale('en')}
              className={`px-2 py-0.5 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                locale === 'en'
                  ? 'bg-[#fde047] text-[#2d2a26]'
                  : 'text-stone-600 dark:text-stone-300 hover:text-[#2d2a26] dark:hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        <div className="text-center mb-4">
          <div className="w-12 h-12 bg-[#fde047] border-2 border-[#2d2a26] dark:border-[#e7decb] rounded-xl mx-auto flex items-center justify-center shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] mb-2 -rotate-3">
            <LockKeyhole className="w-6 h-6 text-[#2d2a26]" />
          </div>
          <h2 className="font-handwriting text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
            {t.title}
          </h2>
          <p className="text-xs font-semibold text-stone-700 dark:text-stone-300">
            {t.schoolName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] mb-1">
              {t.emailLabel}
            </label>
            <input
              type="text"
              list="login-student-suggestions"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={t.emailPlaceholder}
              required
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#2a2723] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-medium text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400 focus:outline-none"
            />
            <datalist id="login-student-suggestions">
              {students.map((st) => (
                <option key={st.id} value={st.name} />
              ))}
            </datalist>
            <p className="font-note text-xs text-stone-600 dark:text-stone-400 mt-1">
              {t.roleHint}
            </p>
          </div>

          {/* Live Parsed Name & Role Preview */}
          {parsedPreview && (
            <div className="p-2.5 rounded-xl bg-[#f4efe6] dark:bg-[#171512] border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb] flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] min-w-0">
                <UserCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <span className="truncate">
                  {t.detectedNamePrefix} <strong>{parsedPreview.name}</strong>
                </span>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-extrabold border border-[#2d2a26] shrink-0 ${ROLE_PREVIEW_STYLE[parsedPreview.role]}`}
              >
                <RoleIcon role={parsedPreview.role} className="w-3 h-3 shrink-0" />
                <span>{getRoleLabel(parsedPreview.role, locale)}</span>
              </span>
            </div>
          )}

          {/* Optional Role Suffix Buttons */}
          <div>
            <p className="text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-1.5">
              {t.appendRoleTitle}
            </p>
            <div className="grid grid-cols-3 gap-1.5">
              {ROLE_SUFFIX_CHIPS.map((chip) => (
                <button
                  key={chip.role}
                  type="button"
                  onClick={() =>
                    handleAppendRole(locale === 'en' ? chip.suffixEn : chip.suffixId)
                  }
                  className="px-2 py-1.5 rounded-xl bg-[#f4efe6] dark:bg-[#24211d] hover:bg-[#fef08a] dark:hover:bg-[#3f3312] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition"
                >
                  <RoleIcon role={chip.role} className="w-3 h-3 shrink-0" />
                  <span className="truncate">{getRoleLabel(chip.role, locale)}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-extrabold py-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{t.submitButton}</span>
            <Sparkles className="w-4 h-4 shrink-0" />
          </button>
        </form>

        {/* Quick Pick from Student Roster */}
        {quickStudents.length > 0 && (
          <div className="mt-4 pt-3 border-t border-dashed border-stone-300 dark:border-stone-700">
            <p className="text-[11px] font-bold text-stone-600 dark:text-stone-400 mb-2 flex items-center justify-center gap-1.5">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>{t.quickSelectTitle}</span>
            </p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {quickStudents.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handlePickStudent(st.name)}
                  className="px-2.5 py-1 rounded-lg bg-[#f4efe6] dark:bg-[#24211d] hover:bg-[#bae6fd] dark:hover:bg-sky-900 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] text-xs font-bold cursor-pointer transition"
                >
                  {st.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
