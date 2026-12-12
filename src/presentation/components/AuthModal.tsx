'use client';

import { FormEvent, useState } from 'react';
import { Globe, LockKeyhole, Sparkles } from 'lucide-react';
import { Locale, UserRole } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { RoleIcon } from '@/presentation/components/ClassHubIcons';

interface AuthModalProps {
  isOpen: boolean;
  locale: Locale;
  onChangeLocale: (next: Locale) => void;
  onLogin: (email: string) => boolean;
}

const QUICK_ROLES: { role: UserRole; email: string }[] = [
  { role: 'ketua', email: 'ketua@kelas.sch.id' },
  { role: 'bendahara', email: 'bendahara@kelas.sch.id' },
  { role: 'sekretaris', email: 'sekretaris@kelas.sch.id' },
  { role: 'siswa', email: 'siswa@kelas.sch.id' },
];

export function AuthModal({ isOpen, locale, onChangeLocale, onLogin }: AuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  if (!isOpen) return null;

  const t = TRANSLATIONS[locale].auth;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (onLogin(email)) {
      setEmail('');
      setPassword('');
    }
  };

  const handleQuickSelect = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('123456');
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="scrap-card rounded-2xl max-w-md w-full p-6 relative">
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
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.emailPlaceholder}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#2a2723] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-medium text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] mb-1">
              {t.passwordLabel}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#2a2723] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-medium text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-[#fde047] hover:bg-[#facc15] text-[#2d2a26] font-bold py-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] transition cursor-pointer flex items-center justify-center gap-2"
          >
            <span>{t.submitButton}</span>
            <Sparkles className="w-4 h-4 shrink-0" />
          </button>
        </form>

        <div className="mt-4 pt-3 border-t border-dashed border-stone-300 dark:border-stone-700">
          <p className="text-[11px] font-bold text-stone-600 dark:text-stone-400 text-center mb-2">
            {t.quickSelectTitle}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {QUICK_ROLES.map((acc) => {
              const copy = t.quickAccounts[acc.role];
              return (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => handleQuickSelect(acc.email)}
                  className="text-left p-2 rounded-xl bg-[#f4efe6] dark:bg-[#24211d] hover:bg-[#fef08a] dark:hover:bg-[#3f3312] border border-[#2d2a26] dark:border-[#e7decb] transition cursor-pointer"
                >
                  <div className="text-xs font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-1.5">
                    <RoleIcon role={acc.role} className="w-3.5 h-3.5 shrink-0" />
                    <span>{copy.label}</span>
                  </div>
                  <div className="text-[10px] text-stone-600 dark:text-stone-400">
                    {copy.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
