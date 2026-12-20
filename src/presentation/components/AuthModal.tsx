'use client';

import { FormEvent, useState } from 'react';
import Image from 'next/image';
import { Globe, Sparkles } from 'lucide-react';
import { Locale, StudentItem } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface AuthModalProps {
  isOpen: boolean;
  locale: Locale;
  students: StudentItem[];
  onChangeLocale: (next: Locale) => void;
  onLogin: (rawInput: string) => boolean;
}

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onLogin(nameInput)) {
      setNameInput('');
    }
  };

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

        <div className="text-center mb-5">
          <div className="w-20 h-20 bg-white border-2 border-[#2d2a26] dark:border-[#e7decb] rounded-2xl mx-auto flex items-center justify-center shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] mb-3 p-1.5 overflow-hidden">
            <Image
              src="/logo-smam1-sleman.jpg"
              alt="Logo SMA Muhammadiyah 1 Sleman"
              width={72}
              height={72}
              priority
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="font-handwriting text-3xl sm:text-4xl font-bold tracking-wide text-[#2d2a26] dark:text-[#f5f0e6]">
            {t.title}
          </h2>
          <p className="text-xs font-semibold text-stone-700 dark:text-stone-300">
            {t.schoolName}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] mb-1.5">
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
          </div>

          <button
            type="submit"
            className="w-full bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-extrabold py-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{t.submitButton}</span>
            <Sparkles className="w-4 h-4 shrink-0" />
          </button>
        </form>
      </div>
    </div>
  );
}
