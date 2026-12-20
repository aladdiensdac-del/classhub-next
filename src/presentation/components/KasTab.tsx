'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { animate, AnimatePresence, motion, useMotionValue } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowUpRight,
  Check,
  ChevronDown,
  Lock,
  Pencil,
  PenLine,
  ReceiptText,
  Sparkles,
  Target,
  Trash2,
  Trophy,
  Wallet,
  X,
} from 'lucide-react';
import { Locale, TransactionItem, TransactionType } from '@/domain/entities/classHub';
import { calculateKasSummary, formatRupiah } from '@/domain/services/formatters';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { KasSoundType } from '@/infrastructure/services/soundEffects';

interface KasTabProps {
  transactions: TransactionItem[];
  kasTarget: number;
  canEditKas: boolean;
  locale: Locale;
  onAddTransaction: (type: TransactionType, title: string, amount: number) => boolean;
  onDeleteTransaction: (id: number) => void;
  onUpdateKasTarget: (target: number) => boolean;
  onPlayKasSound: (type: KasSoundType) => void;
}

function RollingRupiah({ value }: { value: number }) {
  const motionVal = useMotionValue(value);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const unsubscribe = motionVal.on('change', (latest) => {
      setDisplayValue(Math.round(latest));
    });
    const controls = animate(motionVal, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [value, motionVal]);

  return <>{formatRupiah(displayValue)}</>;
}

export function KasTab({
  transactions,
  kasTarget,
  canEditKas,
  locale,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateKasTarget,
  onPlayKasSound,
}: KasTabProps) {
  const t = TRANSLATIONS[locale].kas;
  const [type, setType] = useState<TransactionType>('masuk');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');

  const [isEditingTarget, setIsEditingTarget] = useState(false);
  const [targetDraft, setTargetDraft] = useState(String(kasTarget));

  const summary = useMemo(() => calculateKasSummary(transactions), [transactions]);
  const safeTarget = Math.max(10000, kasTarget);
  const clampedSaldo = Math.max(0, summary.saldo);
  const progressPct = Math.min(100, Math.round((clampedSaldo / safeTarget) * 100));
  const isTargetReached = summary.saldo >= safeTarget;
  const remainingAmount = Math.max(0, safeTarget - summary.saldo);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(amount, 10);
    if (onAddTransaction(type, title, parsed)) {
      onPlayKasSound(type === 'masuk' ? 'coin' : 'whoosh');
      setTitle('');
      setAmount('');
    }
  };

  const handleDelete = (id: number) => {
    onPlayKasSound('pop');
    onDeleteTransaction(id);
  };

  const handleSaveTarget = (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(targetDraft, 10);
    if (onUpdateKasTarget(parsed)) {
      onPlayKasSound('pop');
      setIsEditingTarget(false);
    }
  };

  return (
    <section className="tab-content space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24 }}
          className="min-w-0 sticky-green rounded-2xl p-4 sm:p-5 relative sm:-rotate-1"
        >
          <div className="washi-tape" />
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <Wallet className="w-4 h-4 shrink-0" />
            <span>{t.totalBalance}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words tabular-nums">
            <RollingRupiah value={summary.saldo} />
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.06 }}
          className="min-w-0 sticky-blue rounded-2xl p-4 sm:p-5 relative sm:rotate-1"
        >
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <ArrowDownToLine className="w-4 h-4 shrink-0" />
            <span>{t.totalIncome}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words tabular-nums">
            {formatRupiah(summary.masuk)}
          </h3>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 24, delay: 0.12 }}
          className="min-w-0 sticky-pink rounded-2xl p-4 sm:p-5 relative sm:-rotate-1"
        >
          <p className="text-xs font-extrabold uppercase flex items-center gap-1.5">
            <ArrowUpFromLine className="w-4 h-4 shrink-0" />
            <span>{t.totalExpense}</span>
          </p>
          <h3 className="font-handwriting text-2xl sm:text-3xl font-bold mt-1 break-words tabular-nums">
            {formatRupiah(summary.keluar)}
          </h3>
        </motion.div>
      </div>

      {/* Target Kas Kelas Card (Neobrutalism Progress Bar) */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 340, damping: 26, delay: 0.1 }}
        className="scrap-card rounded-2xl p-4 sm:p-5 space-y-3.5"
      >
        <div className="washi-tape washi-tape-pink" />
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] flex items-center justify-center shrink-0">
              {isTargetReached ? (
                <Trophy className="w-4 h-4" />
              ) : (
                <Target className="w-4 h-4" />
              )}
            </span>
            <h3 className="font-handwriting text-2xl sm:text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
              {t.targetTitle}
            </h3>
            {isTargetReached && (
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#bbf7d0] text-emerald-950 border-2 border-[#2d2a26] text-xs font-extrabold shadow-[2px_2px_0px_#2d2a26]"
              >
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{t.targetReachedBadge}</span>
              </motion.span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="px-2.5 py-1 rounded-xl bg-[#fde047] text-[#2d2a26] border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] text-xs sm:text-sm font-extrabold tabular-nums">
              {progressPct}%
            </span>
            {canEditKas && !isEditingTarget && (
              <motion.button
                type="button"
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.94, y: 1 }}
                transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                onClick={() => {
                  setTargetDraft(String(kasTarget));
                  setIsEditingTarget(true);
                }}
                className="px-3 py-1 rounded-xl bg-[#bae6fd] hover:bg-[#7dd3fc] text-[#2d2a26] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5 shrink-0" />
                <span>{t.targetEditBtn}</span>
              </motion.button>
            )}
          </div>
        </div>

        {/* Inline Edit Target Form */}
        <AnimatePresence initial={false}>
          {canEditKas && isEditingTarget && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSaveTarget}
              className="overflow-hidden"
            >
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#f4efe6] dark:bg-[#171512] p-3 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb]">
                <input
                  type="number"
                  min={10000}
                  step={5000}
                  required
                  value={targetDraft}
                  onChange={(e) => setTargetDraft(e.target.value)}
                  placeholder={t.targetPlaceholder}
                  className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6]"
                />
                <div className="flex items-center gap-2 shrink-0">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.94 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                    className="px-3.5 py-2 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-extrabold text-xs border-2 border-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.targetSaveBtn}</span>
                  </motion.button>
                  <button
                    type="button"
                    onClick={() => setIsEditingTarget(false)}
                    className="px-3 py-2 rounded-xl bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] font-bold text-xs border-2 border-[#2d2a26] dark:border-[#e7decb] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>{t.targetCancelBtn}</span>
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Neobrutalism Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-6 rounded-xl bg-[#f4efe6] dark:bg-[#171512] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] overflow-hidden p-0.5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progressPct}%` }}
              transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              className={`h-full rounded-lg border-r-2 border-[#2d2a26]/40 relative ${
                isTargetReached
                  ? 'bg-gradient-to-r from-[#4ade80] via-[#22c55e] to-[#fde047]'
                  : 'bg-gradient-to-r from-[#86efac] via-[#4ade80] to-[#38bdf8]'
              }`}
            >
              <div className="w-full h-1.5 bg-white/45 rounded-full mt-0.5 mx-auto" />
            </motion.div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-note font-bold text-stone-700 dark:text-stone-300">
            <span>
              {formatRupiah(clampedSaldo)} /{' '}
              <strong className="text-[#2d2a26] dark:text-[#f5f0e6]">
                {formatRupiah(safeTarget)}
              </strong>
            </span>
            <span
              className={
                isTargetReached
                  ? 'text-emerald-700 dark:text-emerald-300'
                  : 'text-stone-600 dark:text-stone-400'
              }
            >
              {isTargetReached
                ? t.targetReachedMsg
                : t.targetRemaining(formatRupiah(remainingAmount))}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Form & Transaction History */}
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
              <motion.button
                type="submit"
                whileHover={{ scale: 1.025, y: -2 }}
                whileTap={{ scale: 0.94, y: 2 }}
                transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                className="w-full bg-[#bbf7d0] hover:bg-[#86efac] font-extrabold py-2.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000] text-sm text-[#2d2a26] cursor-pointer"
              >
                {t.saveBtn}
              </motion.button>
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

          {transactions.length === 0 ? (
            <div className="p-6 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-sm text-stone-600 dark:text-stone-400">
              {t.emptyHistory}
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {transactions.map((tx, index) => {
                  const isMasuk = tx.type === 'masuk';
                  return (
                    <motion.div
                      key={tx.id}
                      layout
                      initial={{ opacity: 0, y: 18, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -28, scale: 0.92 }}
                      transition={{
                        type: 'spring',
                        stiffness: 420,
                        damping: 26,
                        delay: Math.min(index * 0.045, 0.25),
                      }}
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
                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.12, rotate: -6 }}
                            whileTap={{ scale: 0.88 }}
                            transition={{ type: 'spring', stiffness: 520, damping: 18 }}
                            onClick={() => handleDelete(tx.id)}
                            aria-label={`${t.deleteTxAria} ${tx.title}`}
                            className="p-1.5 rounded-lg bg-white dark:bg-[#1e1c19] border border-[#2d2a26] dark:border-[#e7decb] text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
