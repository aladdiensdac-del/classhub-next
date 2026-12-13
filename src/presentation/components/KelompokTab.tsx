'use client';

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Dices,
  Disc3,
  Layers,
  Lock,
  Minus,
  PartyPopper,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Target,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  GroupAssignment,
  Locale,
  SpinMode,
  StickyColorVariant,
} from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';

interface KelompokTabProps {
  participants: string[];
  groupCount: number;
  generatedGroups: GroupAssignment[];
  selectedIndividual: string | null;
  canEditSpin: boolean;
  locale: Locale;
  onAddParticipants: (rawInput: string) => boolean;
  onRemoveParticipant: (index: number) => void;
  onClearParticipants: () => void;
  onChangeGroupCount: (count: number) => void;
  onSpinGroups: () => boolean;
  onResetGroups: () => void;
  onPrepareIndividualSpin: () => { winner: string; winnerIndex: number } | null;
  onCompleteIndividualSpin: (winner: string, removeWinner: boolean) => void;
}

const STICKY_CLASS_MAP: Record<StickyColorVariant, string> = {
  yellow: 'sticky-yellow',
  blue: 'sticky-blue',
  pink: 'sticky-pink',
  green: 'sticky-green',
};

const WHEEL_COLORS = [
  '#fde047',
  '#bae6fd',
  '#fbcfe8',
  '#bbf7d0',
  '#fed7aa',
  '#ddd6fe',
];

const PRESET_COUNTS = [2, 3, 4, 5, 6];

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

function describeSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? '0' : '1';
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 0 ${end.x} ${end.y} Z`;
}

export function KelompokTab({
  participants,
  groupCount,
  generatedGroups,
  selectedIndividual,
  canEditSpin,
  locale,
  onAddParticipants,
  onRemoveParticipant,
  onClearParticipants,
  onChangeGroupCount,
  onSpinGroups,
  onResetGroups,
  onPrepareIndividualSpin,
  onCompleteIndividualSpin,
}: KelompokTabProps) {
  const t = TRANSLATIONS[locale].kelompok;
  const [spinMode, setSpinMode] = useState<SpinMode>('kelompok');
  const [removeAfterPick, setRemoveAfterPick] = useState(false);
  const [rawInput, setRawInput] = useState('');
  const [isSpinning, setIsSpinning] = useState(false);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [previewName, setPreviewName] = useState<string>('');
  const spinTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const previewIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) clearTimeout(spinTimeoutRef.current);
      if (previewIntervalRef.current) clearInterval(previewIntervalRef.current);
    };
  }, []);

  const wheelSlices = useMemo(() => {
    const prefix = t.defaultParticipantPrefix;
    const items =
      participants.length > 0
        ? participants
        : [`${prefix} 1`, `${prefix} 2`, `${prefix} 3`, `${prefix} 4`];
    const sliceAngle = 360 / items.length;
    return items.map((label, idx) => {
      const startAngle = idx * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const midAngle = startAngle + sliceAngle / 2;
      return {
        label,
        color: WHEEL_COLORS[idx % WHEEL_COLORS.length],
        path: describeSlice(140, 140, 130, startAngle, endAngle),
        midAngle,
      };
    });
  }, [participants, t.defaultParticipantPrefix]);

  const handleAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canEditSpin) return;
    if (onAddParticipants(rawInput)) {
      setRawInput('');
    }
  };

  const handleSpinClick = () => {
    if (isSpinning || !canEditSpin) return;

    if (spinMode === 'kelompok') {
      if (participants.length < 2 || groupCount < 2 || groupCount > participants.length) {
        onSpinGroups();
        return;
      }

      setIsSpinning(true);
      const extraSpins = 5 * 360 + Math.floor(Math.random() * 360);
      setWheelRotation((prev) => prev + extraSpins);

      let idx = 0;
      setPreviewName(participants[0]);
      previewIntervalRef.current = setInterval(() => {
        idx = (idx + 1) % participants.length;
        setPreviewName(participants[idx]);
      }, 90);

      spinTimeoutRef.current = setTimeout(() => {
        if (previewIntervalRef.current) {
          clearInterval(previewIntervalRef.current);
          previewIntervalRef.current = null;
        }
        onSpinGroups();
        setIsSpinning(false);
      }, 2200);
      return;
    }

    const pick = onPrepareIndividualSpin();
    if (!pick) return;

    const sliceAngle = 360 / participants.length;
    const midAngle = pick.winnerIndex * sliceAngle + sliceAngle / 2;

    setIsSpinning(true);
    setWheelRotation((prev) => {
      const currentMod = ((prev % 360) + 360) % 360;
      const targetMod = (360 - midAngle) % 360;
      const delta = (targetMod - currentMod + 360) % 360;
      return prev + 5 * 360 + delta;
    });

    let idx = 0;
    setPreviewName(participants[0]);
    previewIntervalRef.current = setInterval(() => {
      idx = (idx + 1) % participants.length;
      setPreviewName(participants[idx]);
    }, 90);

    spinTimeoutRef.current = setTimeout(() => {
      if (previewIntervalRef.current) {
        clearInterval(previewIntervalRef.current);
        previewIntervalRef.current = null;
      }
      onCompleteIndividualSpin(pick.winner, removeAfterPick);
      setIsSpinning(false);
    }, 2200);
  };

  const hasResults =
    (spinMode === 'kelompok' && generatedGroups.length > 0) ||
    (spinMode === 'individu' && selectedIndividual !== null);

  return (
    <section className="tab-content space-y-6">
      <div className="scrap-card rounded-2xl p-5 sm:p-6">
        <div className="washi-tape washi-tape-pink" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-3 border-b-2 border-dashed border-stone-300 dark:border-stone-700">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#fde047] text-[#2d2a26] border border-[#2d2a26] dark:border-[#e7decb]">
                <Dices className="w-3.5 h-3.5 shrink-0" />
                <span>{t.badge}</span>
              </span>
              {!canEditSpin && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-stone-100 dark:bg-[#2a2723] text-stone-600 dark:text-stone-300 border border-stone-400">
                  <Lock className="w-3 h-3" />
                  {t.readOnlyBadge}
                </span>
              )}
            </div>
            <h3 className="font-handwriting text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] mt-2">
              {spinMode === 'kelompok' ? t.groupTitle : t.individualTitle}
            </h3>
            <p className="font-note text-sm sm:text-base text-stone-700 dark:text-stone-300">
              {spinMode === 'kelompok' ? t.groupSubtitle : t.individualSubtitle}
            </p>
          </div>
          {canEditSpin && hasResults && (
            <button
              type="button"
              onClick={onResetGroups}
              disabled={isSpinning}
              className="font-note text-sm font-bold bg-stone-100 dark:bg-[#2a2723] text-[#2d2a26] dark:text-[#f5f0e6] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] px-3.5 py-2 rounded-xl hover:opacity-90 cursor-pointer w-fit flex items-center gap-1.5 disabled:opacity-50"
            >
              <RotateCcw className="w-4 h-4" />
              {t.resetResultsBtn}
            </button>
          )}
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-2.5 mb-6">
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => setSpinMode('kelompok')}
            className={`px-4 py-2 rounded-xl font-bold text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center gap-2 transition cursor-pointer disabled:opacity-50 ${
              spinMode === 'kelompok'
                ? 'bg-[#fde047] text-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000]'
                : 'bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6]'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{t.modeGroupBtn}</span>
          </button>
          <button
            type="button"
            disabled={isSpinning}
            onClick={() => setSpinMode('individu')}
            className={`px-4 py-2 rounded-xl font-bold text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center gap-2 transition cursor-pointer disabled:opacity-50 ${
              spinMode === 'individu'
                ? 'bg-[#bae6fd] text-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] dark:shadow-[3px_3px_0px_#000000]'
                : 'bg-[#fffdf9] dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6]'
            }`}
          >
            <Target className="w-4 h-4" />
            <span>{t.modeIndividualBtn}</span>
          </button>
        </div>

        {/* Step 1 & Step 2 + Wheel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Step 1 (Participants) & Step 2 (Mode options) */}
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] flex items-center gap-2">
                  <Users className="w-5 h-5 shrink-0" />
                  <span>
                    {t.step1Title} ({participants.length})
                  </span>
                </h4>
                {canEditSpin && participants.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearParticipants}
                    disabled={isSpinning}
                    className="text-xs font-bold text-rose-700 dark:text-rose-300 hover:underline flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {t.clearBtn}
                  </button>
                )}
              </div>

              {canEditSpin && (
                <form
                  onSubmit={handleAddSubmit}
                  className="bg-[#f4efe6] dark:bg-[#171512] p-3.5 rounded-xl border-2 border-dashed border-[#2d2a26] dark:border-[#e7decb] flex flex-col sm:flex-row gap-2.5"
                >
                  <input
                    type="text"
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    placeholder={t.addPlaceholder}
                    disabled={isSpinning}
                    className="flex-1 px-3 py-2.5 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] text-sm text-[#2d2a26] dark:text-[#f5f0e6] placeholder:text-stone-400"
                  />
                  <button
                    type="submit"
                    disabled={isSpinning}
                    className="bg-[#bae6fd] hover:bg-[#7dd3fc] dark:bg-sky-900 dark:hover:bg-sky-800 text-[#2d2a26] dark:text-sky-100 font-bold py-2.5 px-4 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] text-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <UserPlus className="w-4 h-4" />
                    {t.addBtn}
                  </button>
                </form>
              )}

              {participants.length === 0 ? (
                <div className="p-5 rounded-xl border-2 border-dashed border-stone-300 dark:border-stone-700 text-center font-note text-base text-stone-600 dark:text-stone-400">
                  {t.emptyParticipants}
                </div>
              ) : (
                <div className="flex flex-wrap gap-2 max-h-44 overflow-y-auto p-1">
                  {participants.map((name, idx) => (
                    <span
                      key={`${name}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-white dark:bg-[#24211d] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000] font-note text-sm font-bold text-[#2d2a26] dark:text-[#f5f0e6]"
                    >
                      <span>{name}</span>
                      {canEditSpin && (
                        <button
                          type="button"
                          onClick={() => onRemoveParticipant(idx)}
                          disabled={isSpinning}
                          aria-label={`${t.removeParticipantAria} ${name}`}
                          className="text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950 rounded-md p-0.5 cursor-pointer disabled:opacity-40"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Step 2: Mode-specific controls */}
            {spinMode === 'kelompok' ? (
              <div className="sticky-yellow rounded-2xl p-4 sm:p-5 space-y-3 relative">
                <h4 className="font-handwriting text-2xl font-bold flex items-center gap-2">
                  <Layers className="w-5 h-5 shrink-0" />
                  <span>
                    {t.step2GroupTitle} {groupCount}
                  </span>
                </h4>

                {canEditSpin && (
                  <>
                    <div className="flex flex-wrap gap-2">
                      {PRESET_COUNTS.map((count) => {
                        const isSelected = groupCount === count;
                        return (
                          <button
                            key={count}
                            type="button"
                            disabled={isSpinning}
                            onClick={() => onChangeGroupCount(count)}
                            className={`px-3 py-1.5 rounded-xl font-bold text-sm border-2 border-[#2d2a26] dark:border-[#e7decb] transition cursor-pointer disabled:opacity-50 ${
                              isSelected
                                ? 'bg-[#2d2a26] text-[#fde047] dark:bg-[#fde047] dark:text-[#2d2a26] shadow-[2px_2px_0px_#2d2a26] dark:shadow-[2px_2px_0px_#000000]'
                                : 'bg-white dark:bg-[#24211d] text-[#2d2a26] dark:text-[#f5f0e6] hover:bg-amber-50 dark:hover:bg-[#332c22]'
                            }`}
                          >
                            {count} {t.groupsUnit}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between bg-white dark:bg-[#24211d] p-2.5 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb]">
                      <span className="font-note text-base font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
                        {t.manualLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isSpinning || groupCount <= 2}
                          onClick={() => onChangeGroupCount(groupCount - 1)}
                          aria-label={t.decreaseGroupAria}
                          className="w-8 h-8 rounded-lg bg-[#f4efe6] dark:bg-[#1e1c19] border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer disabled:opacity-40"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-bold text-base text-[#2d2a26] dark:text-[#f5f0e6]">
                          {groupCount}
                        </span>
                        <button
                          type="button"
                          disabled={isSpinning || groupCount >= Math.max(2, participants.length)}
                          onClick={() => onChangeGroupCount(groupCount + 1)}
                          aria-label={t.increaseGroupAria}
                          className="w-8 h-8 rounded-lg bg-[#f4efe6] dark:bg-[#1e1c19] border-2 border-[#2d2a26] dark:border-[#e7decb] flex items-center justify-center text-[#2d2a26] dark:text-[#f5f0e6] cursor-pointer disabled:opacity-40"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="sticky-blue rounded-2xl p-4 sm:p-5 space-y-3 relative">
                <h4 className="font-handwriting text-2xl font-bold flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 shrink-0" />
                  <span>{t.step2IndividualTitle}</span>
                </h4>
                <p className="font-note text-sm sm:text-base opacity-90">{t.individualHint}</p>
                {canEditSpin && (
                  <label className="flex items-center gap-2.5 bg-white dark:bg-[#24211d] p-3 rounded-xl border-2 border-[#2d2a26] dark:border-[#e7decb] cursor-pointer text-[#2d2a26] dark:text-[#f5f0e6]">
                    <input
                      type="checkbox"
                      checked={removeAfterPick}
                      disabled={isSpinning}
                      onChange={(e) => setRemoveAfterPick(e.target.checked)}
                      className="w-4 h-4 accent-[#2d2a26]"
                    />
                    <span className="font-note text-sm sm:text-base font-bold">
                      {t.removeAfterPickLabel}
                    </span>
                  </label>
                )}
              </div>
            )}
          </div>

          {/* Right: Roda Spin & Tombol Spin */}
          <div className="lg:col-span-5 bg-[#f4efe6] dark:bg-[#171512] rounded-2xl p-5 border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[4px_4px_0px_#2d2a26] dark:shadow-[4px_4px_0px_#000000] flex flex-col items-center gap-4">
            <h4 className="font-handwriting text-2xl font-bold text-[#2d2a26] dark:text-[#f5f0e6] self-start flex items-center gap-2">
              <Disc3 className="w-5 h-5 shrink-0" />
              <span>
                {t.step3TitlePrefix}{' '}
                {spinMode === 'kelompok' ? t.wheelGroupLabel : t.wheelIndividualLabel}
              </span>
            </h4>

            <div className="relative w-56 h-56 sm:w-72 sm:h-72 max-w-full flex items-center justify-center">
              <div
                aria-hidden="true"
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-rose-600 drop-shadow-[0_2px_0_#2d2a26]"
              />

              <svg
                viewBox="0 0 280 280"
                className="w-full h-full drop-shadow-[4px_4px_0px_#2d2a26] dark:drop-shadow-[4px_4px_0px_#000000]"
                style={{
                  transform: `rotate(${wheelRotation}deg)`,
                  transition: 'transform 2.2s cubic-bezier(0.17, 0.67, 0.12, 0.99)',
                }}
              >
                <circle cx="140" cy="140" r="134" fill="#2d2a26" />
                {wheelSlices.map((slice, idx) => {
                  const truncated =
                    slice.label.length > 10 ? `${slice.label.slice(0, 9)}…` : slice.label;
                  return (
                    <g key={`${slice.label}-${idx}`}>
                      <path
                        d={slice.path}
                        fill={slice.color}
                        stroke="#2d2a26"
                        strokeWidth="2"
                      />
                      <text
                        x="140"
                        y="140"
                        fill="#2d2a26"
                        fontSize={wheelSlices.length > 10 ? '9' : '11'}
                        fontWeight="700"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${slice.midAngle - 90}, 140, 140) translate(82, 0)`}
                      >
                        {truncated}
                      </text>
                    </g>
                  );
                })}
                <circle
                  cx="140"
                  cy="140"
                  r="22"
                  fill="#fffdf9"
                  stroke="#2d2a26"
                  strokeWidth="3"
                />
                <text
                  x="140"
                  y="141"
                  fill="#2d2a26"
                  fontSize="11"
                  fontWeight="800"
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  SPIN
                </text>
              </svg>
            </div>

            {isSpinning && (
              <p className="inline-flex items-center gap-1.5 px-4 py-1 rounded-xl bg-[#bae6fd] dark:bg-sky-900 border-2 border-[#2d2a26] dark:border-[#e7decb] font-note text-lg font-bold text-[#2d2a26] dark:text-sky-100 animate-pulse">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>
                  {t.spinningPrefix} {previewName}
                </span>
              </p>
            )}

            {canEditSpin ? (
              <button
                type="button"
                onClick={handleSpinClick}
                disabled={isSpinning}
                className="w-full py-3.5 px-4 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-[#2d2a26] font-extrabold text-base border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[4px_4px_0px_#2d2a26] dark:shadow-[4px_4px_0px_#000000] flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-75"
              >
                <Dices className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
                <span>
                  {isSpinning
                    ? t.spinningBtn
                    : spinMode === 'kelompok'
                      ? t.spinGroupBtn
                      : t.spinIndividualBtn}
                </span>
              </button>
            ) : (
              <div className="w-full py-3 px-4 rounded-xl bg-stone-200 dark:bg-[#24211d] text-stone-600 dark:text-stone-300 font-bold text-xs sm:text-sm border-2 border-dashed border-stone-400 text-center flex items-center justify-center gap-2">
                <Lock className="w-4 h-4 shrink-0" />
                <span>{t.readOnlySpinNotice}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Individual Winner Result */}
      {!isSpinning && spinMode === 'individu' && selectedIndividual && (
        <div className="sticky-green rounded-2xl p-6 sm:p-8 text-center relative max-w-xl mx-auto">
          <div className="washi-tape" />
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#fde047] border-2 border-[#2d2a26] shadow-[3px_3px_0px_#2d2a26] flex items-center justify-center mb-3 -rotate-3">
            <UserCheck className="w-8 h-8 text-[#2d2a26]" />
          </div>
          <p className="text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5">
            <PartyPopper className="w-4 h-4 shrink-0" />
            <span>{t.selectedBadge}</span>
          </p>
          <h4 className="font-handwriting text-4xl sm:text-5xl font-bold mt-1">
            {selectedIndividual}
          </h4>
          <p className="font-note text-base mt-2 opacity-90">{t.selectedHint}</p>
        </div>
      )}

      {/* Group Results Grid */}
      {!isSpinning && spinMode === 'kelompok' && generatedGroups.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            <h4 className="font-handwriting text-3xl font-bold text-[#2d2a26] dark:text-[#f5f0e6]">
              {t.groupResultsTitle}
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {generatedGroups.map((group) => (
              <div
                key={group.groupNumber}
                className={`${STICKY_CLASS_MAP[group.colorVariant]} rounded-2xl p-5 relative`}
              >
                <div className="washi-tape" />
                <div className="flex items-center justify-between mb-3 pb-2 border-b-2 border-dashed border-[#2d2a26]/30 dark:border-white/20">
                  <h5 className="font-handwriting text-2xl font-bold flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    {t.groupCardPrefix} {group.groupNumber}
                  </h5>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white dark:bg-[#1e1c19] text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb]">
                    {group.members.length} {t.membersUnit}
                  </span>
                </div>
                <ul className="space-y-2">
                  {group.members.map((member, idx) => (
                    <li
                      key={`${group.groupNumber}-${member}-${idx}`}
                      className="px-3 py-2 rounded-xl bg-white/90 dark:bg-[#1e1c19]/90 text-[#2d2a26] dark:text-[#f5f0e6] border border-[#2d2a26] dark:border-[#e7decb] font-note text-base font-bold flex items-center gap-2"
                    >
                      <span className="w-5 h-5 rounded-md bg-[#fde047] text-[#2d2a26] border border-[#2d2a26] text-xs font-extrabold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="min-w-0 break-words">{member}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
