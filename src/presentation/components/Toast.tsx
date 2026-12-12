'use client';

import { AlertTriangle, Star } from 'lucide-react';
import { ToastState } from '@/presentation/hooks/useClassHub';

interface ToastProps {
  toast: ToastState | null;
}

export function Toast({ toast }: ToastProps) {
  if (!toast) return null;

  const isError = toast.variant === 'error';

  return (
    <div className="fixed top-4 right-4 z-50 max-w-xs sm:max-w-sm animate-[popIn_0.2s_ease-out]">
      <div
        className={`px-4 py-2.5 rounded-xl border-2 flex items-center gap-2.5 text-sm font-bold shadow-[4px_4px_0px_#2d2a26] dark:shadow-[4px_4px_0px_#000000] ${
          isError
            ? 'bg-rose-200 text-rose-950 border-[#2d2a26] dark:bg-rose-950 dark:text-rose-100 dark:border-rose-400'
            : 'bg-[#fef08a] text-[#2d2a26] border-[#2d2a26] dark:bg-amber-950 dark:text-amber-100 dark:border-amber-400'
        }`}
      >
        {isError ? (
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-700 dark:text-rose-300" />
        ) : (
          <Star className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-300 fill-current" />
        )}
        <span className="font-note text-base leading-tight">{toast.message}</span>
      </div>
    </div>
  );
}
