'use client';

import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  ChevronDown,
  Lock,
  PenLine,
  ReceiptText,
  Trash2,
  Wallet,
} from 'lucide-react';
import { Locale, TransactionItem, TransactionType } from '@/domain/entities/classHub';
import { calculateKasSummary, formatRupiah } from '@/domain/services/formatters';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface KasTabProps {
  transactions: TransactionItem[];
  canEditKas: boolean;
  locale: Locale;
  onAddTransaction: (type: TransactionType, title: string, amount: number) => boolean;
  onDeleteTransaction: (id: number) => void;
}

export function KasTab({
  transactions,
  canEditKas,
  locale,
  onAddTransaction,
  onDeleteTransaction,
}: KasTabProps) {
  const t = TRANSLATIONS[locale].kas;
  const [type, setType] = useState<TransactionType>('masuk');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');

  const summary = useMemo(() => calculateKasSummary(transactions), [transactions]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(amount, 10);
    if (onAddTransaction(type, title, parsed)) {
      setTitle('');
      setAmount('');
    }
  };

  return (
    <section className="tab-content space-y-7">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="min-w-0 sticky-green rounded-2xl p-4 sm:p-5 relative sm:-rotate-1">
          <div className="washi-tape" />
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <Wallet className="w-4 h-4 shrink-0" />
            <span>{t.totalBalance}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words">
            {formatRupiah(summary.saldo)}
          </h3>
        </div>
        <div className="min-w-0 sticky-blue rounded-2xl p-4 sm:p-5 relative sm:rotate-1">
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <ArrowDownToLine className="w-4 h-4 shrink-0" />
            <span>{t.totalIncome}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words">
            {formatRupiah(summary.masuk)}
          </h3>
        </div>
        <div className="min-w-0 sticky-pink rounded-2xl p-4 sm:p-5 relative sm:-rotate-1">
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <ArrowUpFromLine className="w-4 h-4 shrink-0" />
            <span>{t.totalExpense}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words">
            {formatRupiah(summary.keluar)}
          </h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="scrap-card rounded-2xl p-5 h-fit">
          <div className="washi-tape washi-tape-teal" />
          <h3 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
            <PenLine className="w-5 h-5 shrink-0" />
            <span>{t.recordTitle}</span>
          </h3>

          {canEditKas ? (
            <form onSubmit={handleSubmit} className="space-y-3 mt-3">
              <div className="relative">
                {type === 'masuk' ? (
                  <ArrowDownLeft className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-700 dark:text-emerald-400" />
                ) : (
                  <ArrowUpRight className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-rose-700 dark:text-rose-400" />
                )}
                <select
                  aria-label={t.txTypeAria}
                  value={type}
                  onChange={(e) => setType(e.target.value as TransactionType)}
                  className="appearance-none w-full pl-9 pr-9 py-2.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-semibold text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer"
                >
                  <option value="masuk">{t.incomeOption}</option>
                  <option value="keluar">{t.expenseOption}</option>
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#2d2a26] dark:text-[#f5f0e6]" />
              </div>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.descPlaceholder}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder={t.amountPlaceholder}
                min={500}
                required
                className="w-full px-3 py-2.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
              />
              <button
                type="submit"
                className="w-full bg-[#bbf7d0] hover:bg-[#86efac] font-bold py-2.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] text-sm text-[#2d2a26] cursor-pointer"
              >
                {t.saveBtn}
              </button>
            </form>
          ) : (
            <div className="mt-3 p-4 rounded-xl bg-[#f4efe6] dark:bg-[#171512] border-2 border-dashed border-stone-400 dark:border-stone-600 text-center space-y-2">
              <Lock className="w-6 h-6 mx-auto text-stone-600 dark:text-stone-400" />
              <p className="font-note text-sm font-bold text-stone-700 dark:text-stone-300">
                {t.readOnlyPrefix} <strong>{t.treasurerRole}</strong> {t.orWord}{' '}
                <strong>{t.presidentRole}</strong> {t.readOnlySuffix}
              </p>
            </div>
          )}
        </div>

        <div className="lg:col-span-2 scrap-card rounded-2xl p-5">
          <div className="washi-tape" />
          <h3 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mb-4 pb-2 border-b-2 border-dashed border-stone-300 dark:border-stone-700 flex items-center gap-2">
            <ReceiptText className="w-5 h-5 shrink-0" />
            <span>{t.historyTitle}</span>
          </h3>
          <div className="space-y-3">
            {transactions.map((tx) => {
              const isMasuk = tx.type === 'masuk';
              return (
                <div
                  key={tx.id}
                  className={`p-3 sm:p-3.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] ${
                    isMasuk
                      ? 'bg-[#f0fdf4] dark:bg-emerald-950/60'
                      : 'bg-[#fff1f2] dark:bg-rose-950/60'
                  } text-[#2d2a26] dark:text-[#f5f0e6] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5`}
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center shrink-0 ${
                        isMasuk
                          ? 'bg-[#bbf7d0] dark:bg-emerald-900 text-emerald-950 dark:text-emerald-100'
                          : 'bg-[#fecdd3] dark:bg-rose-900 text-rose-950 dark:text-rose-100'
                      }`}
                    >
                      {isMasuk ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold break-words sm:truncate">{tx.title}</h4>
                      <p className="font-note text-xs text-stone-700 dark:text-stone-300 font-semibold">
                        {tx.date}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 ml-auto">
                    <span
                      className={`whitespace-nowrap font-note text-sm sm:text-base font-bold px-2.5 py-0.5 rounded-lg bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] ${
                        isMasuk
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-rose-800 dark:text-rose-300'
                      }`}
                    >
                      {isMasuk ? '+' : '-'} {formatRupiah(tx.amount)}
                    </span>
                    {canEditKas && (
                      <button
                        type="button"
                        onClick={() => onDeleteTransaction(tx.id)}
                        aria-label={`${t.deleteTxAria} ${tx.title}`}
                        className="p-1.5 rounded-lg bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
