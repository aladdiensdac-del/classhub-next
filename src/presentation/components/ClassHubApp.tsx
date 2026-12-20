'use client';

import { useCallback, useEffect, useState } from 'react';
import { Swords } from 'lucide-react';
import { DuelChallenge, Locale, TabId } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { AkunTab } from '@/presentation/components/AkunTab';
import { AuthModal } from '@/presentation/components/AuthModal';
import { BerandaTab } from '@/presentation/components/BerandaTab';
import { CountdownModal, getDaysRemaining } from '@/presentation/components/CountdownModal';
import { Header } from '@/presentation/components/Header';
import { KasTab } from '@/presentation/components/KasTab';
import { KelompokTab } from '@/presentation/components/KelompokTab';
import { LatihanTab } from '@/presentation/components/LatihanTab';
import { MobileNav } from '@/presentation/components/MobileNav';
import { Sidebar } from '@/presentation/components/Sidebar';
import { SiswaTab } from '@/presentation/components/SiswaTab';
import { SpeedDialFab } from '@/presentation/components/SpeedDialFab';
import { Toast } from '@/presentation/components/Toast';
import { useClassHub } from '@/presentation/hooks/useClassHub';
import { useLanguage } from '@/presentation/hooks/useLanguage';
import { useProfilePhoto } from '@/presentation/hooks/useProfilePhoto';
import { useSoundSettings } from '@/presentation/hooks/useSoundSettings';
import { useTheme } from '@/presentation/hooks/useTheme';

function parseDuelFromWindow(): DuelChallenge | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  const packId = params.get('duelPack');
  const challengerName = params.get('duelFrom');
  const targetScore = Number(params.get('duelScore'));
  const totalQuestions = Number(params.get('duelTotal')) || 10;
  const targetTimeSec = Number(params.get('duelTime')) || 60;
  if (!packId || !challengerName || Number.isNaN(targetScore)) return null;
  return {
    packId,
    challengerName,
    targetScore,
    totalQuestions,
    targetTimeSec,
  };
}

export function ClassHubApp() {
  const { locale, setLocale } = useLanguage();

  const {
    state,
    user,
    activeProfile,
    permissions,
    activeTab,
    setActiveTab,
    currentDay,
    changeDay,
    toast,
    showToast,
    login,
    logout,
    togglePiket,
    addPiketMember,
    updatePiketMember,
    deletePiketMember,
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    addTask,
    toggleTask,
    deleteTask,
    addTransaction,
    deleteTransaction,
    updateKasTarget,
    addParticipants,
    removeParticipant,
    clearParticipants,
    setGroupCount,
    spinGroups,
    resetGroups,
    prepareIndividualSpin,
    completeIndividualSpin,
    addStudent,
    updateStudent,
    deleteStudent,
    updateStudentProfileMeta,
    addCountdownEvent,
    deleteCountdownEvent,
    submitMoodCheckIn,
    addShoutout,
    deleteShoutout,
    loseQuizHeart,
    completeStudyCard,
    completeQuizPack,
    buyStreakFreeze,
    promoteLeague,
  } = useClassHub(locale);

  const { theme, toggleTheme, mounted } = useTheme();
  const { photoUrl, uploadPhoto, removePhoto } = useProfilePhoto(user?.id ?? null);
  const {
    muted: soundMuted,
    soundStyle,
    toggleMute,
    setSoundStyle,
    playNavSound,
    playKasSound,
  } = useSoundSettings();
  const [isCountdownOpen, setIsCountdownOpen] = useState(false);

  const handleSelectTab = useCallback(
    (tab: TabId) => {
      playNavSound();
      setActiveTab(tab);
    },
    [playNavSound, setActiveTab]
  );
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [incomingDuel, setIncomingDuel] = useState<DuelChallenge | null>(() =>
    parseDuelFromWindow()
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => clearInterval(timer);
  }, []);

  const nextCountdownBadge = (() => {
    if (!mounted) return null;
    const upcoming = state.countdownEvents
      .map((ev) => getDaysRemaining(ev.date, nowMs))
      .filter((d) => d >= 0)
      .sort((a, b) => a - b);
    if (upcoming.length === 0) return null;
    const cdT = TRANSLATIONS[locale].countdown;
    return upcoming[0] === 0 ? cdT.todayBadge : cdT.daysLeftBadge(upcoming[0]);
  })();

  const handleChangeLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocale(next);
      showToast(TRANSLATIONS[next].toast.languageChanged, 'success');
    },
    [locale, setLocale, showToast]
  );

  const handleUploadPhoto = useCallback(
    async (file: File) => {
      const res = await uploadPhoto(file, locale);
      showToast(res.message, res.ok ? 'success' : 'error');
    },
    [uploadPhoto, locale, showToast]
  );

  const handleRemovePhoto = useCallback(() => {
    const res = removePhoto(locale);
    showToast(res.message, res.ok ? 'success' : 'error');
  }, [removePhoto, locale, showToast]);

  return (
    <>
      <Toast toast={toast} />
      <AuthModal
        isOpen={user === null}
        locale={locale}
        students={state.students}
        onChangeLocale={handleChangeLocale}
        onLogin={login}
      />

      <Header
        user={user}
        permissions={permissions}
        currentDay={currentDay}
        locale={locale}
        theme={theme}
        mounted={mounted}
        photoUrl={photoUrl}
        onChangeDay={changeDay}
        onToggleTheme={toggleTheme}
      />

      <Sidebar
        user={user}
        permissions={permissions}
        activeTab={activeTab}
        locale={locale}
        photoUrl={photoUrl}
        onSelectTab={handleSelectTab}
      />

      <div className="max-w-6xl mx-auto px-4 pt-6 sm:pt-8 pb-32 md:pb-24">
        {mounted && incomingDuel && activeTab !== 'latihan' && (
          <div className="mb-5 rounded-2xl p-3.5 bg-[#fde047] dark:bg-[#3f3312] text-[#2d2a26] dark:text-[#fef08a] border-2 border-[#2d2a26] dark:border-[#e7decb] shadow-[3px_3px_0px_#2d2a26] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm min-w-0">
              <Swords className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
              <span className="truncate">
                {TRANSLATIONS[locale].latihan.duelBannerTitle} ({incomingDuel.challengerName}:{' '}
                {incomingDuel.targetScore}/{incomingDuel.totalQuestions})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('latihan')}
              className="px-3 py-1 rounded-xl bg-[#bbf7d0] hover:bg-[#86efac] text-[#2d2a26] font-extrabold text-xs border border-[#2d2a26] cursor-pointer shrink-0"
            >
              {TRANSLATIONS[locale].latihan.duelAcceptBtn}
            </button>
          </div>
        )}

        <main className="w-full min-w-0">
          {activeTab === 'beranda' && (
            <BerandaTab
              currentDay={currentDay}
              schedule={state.schedule}
              tasks={state.tasks}
              students={state.students}
              countdownEvents={state.countdownEvents}
              xp={activeProfile.xp}
              moodCheckIns={state.moodCheckIns}
              shoutouts={state.shoutouts}
              userEmail={user?.id ?? ''}
              canEdit={permissions.canEditScheduleAndTasks}
              canEditPiketSchedule={permissions.canEditAll}
              locale={locale}
              mounted={mounted}
              nowMs={nowMs}
              onChangeDay={changeDay}
              onOpenCountdown={() => setIsCountdownOpen(true)}
              onTogglePiket={togglePiket}
              onAddPiketMember={addPiketMember}
              onUpdatePiketMember={updatePiketMember}
              onDeletePiketMember={deletePiketMember}
              onAddScheduleItem={addScheduleItem}
              onUpdateScheduleItem={updateScheduleItem}
              onDeleteScheduleItem={deleteScheduleItem}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
              onSubmitMood={submitMoodCheckIn}
              onAddShoutout={addShoutout}
              onDeleteShoutout={deleteShoutout}
            />
          )}

          {activeTab === 'latihan' && (
            <LatihanTab
              xp={activeProfile.xp}
              quizProgress={activeProfile.quizProgress}
              students={state.students}
              studentProfiles={state.studentProfiles}
              playerId={user?.id ?? ''}
              playerName={user?.name ?? permissions.roleLabel}
              locale={locale}
              mounted={mounted}
              nowMs={nowMs}
              incomingDuel={mounted ? incomingDuel : null}
              onDismissDuel={() => setIncomingDuel(null)}
              onLoseHeart={loseQuizHeart}
              onCompleteStudyCard={completeStudyCard}
              onCompleteQuizPack={completeQuizPack}
              onBuyStreakFreeze={buyStreakFreeze}
              onPromoteLeague={promoteLeague}
              onNotify={showToast}
            />
          )}

          {activeTab === 'kas' && (
            <KasTab
              transactions={state.transactions}
              kasTarget={state.kasTarget}
              canEditKas={permissions.canEditKas}
              locale={locale}
              onAddTransaction={addTransaction}
              onDeleteTransaction={deleteTransaction}
              onUpdateKasTarget={updateKasTarget}
              onPlayKasSound={playKasSound}
            />
          )}

          {activeTab === 'kelompok' && (
            <KelompokTab
              participants={state.participants}
              groupCount={state.groupCount}
              generatedGroups={state.generatedGroups}
              selectedIndividual={state.selectedIndividual}
              canEditSpin={permissions.canEditAll}
              locale={locale}
              onAddParticipants={addParticipants}
              onRemoveParticipant={removeParticipant}
              onClearParticipants={clearParticipants}
              onChangeGroupCount={setGroupCount}
              onSpinGroups={spinGroups}
              onResetGroups={resetGroups}
              onPrepareIndividualSpin={prepareIndividualSpin}
              onCompleteIndividualSpin={completeIndividualSpin}
            />
          )}

          {activeTab === 'siswa' && (
            <SiswaTab
              students={state.students}
              studentProfiles={state.studentProfiles}
              currentUserId={user?.id ?? ''}
              canEdit={permissions.canEditStudents}
              locale={locale}
              onAddStudent={addStudent}
              onUpdateStudent={updateStudent}
              onUpdateStudentProfileMeta={updateStudentProfileMeta}
              onDeleteStudent={deleteStudent}
              onNotify={showToast}
            />
          )}

          {activeTab === 'akun' && (
            <AkunTab
              user={user}
              permissions={permissions}
              locale={locale}
              theme={theme}
              mounted={mounted}
              photoUrl={photoUrl}
              soundMuted={soundMuted}
              soundStyle={soundStyle}
              onChangeLocale={handleChangeLocale}
              onToggleTheme={toggleTheme}
              onToggleMute={toggleMute}
              onChangeSoundStyle={setSoundStyle}
              onUploadPhoto={handleUploadPhoto}
              onRemovePhoto={handleRemovePhoto}
              onLogout={logout}
            />
          )}
        </main>
      </div>

      <MobileNav activeTab={activeTab} locale={locale} onSelectTab={handleSelectTab} />

      {user !== null && (
        <>
          {activeTab !== 'akun' && (
            <SpeedDialFab
              activeTab={activeTab}
              locale={locale}
              countdownBadge={nextCountdownBadge}
              latihanBadge={`${activeProfile.xp} XP`}
              onSelectTab={handleSelectTab}
              onOpenCountdown={() => setIsCountdownOpen(true)}
              onNavSound={playNavSound}
            />
          )}
          <CountdownModal
            isOpen={isCountdownOpen}
            events={state.countdownEvents}
            canEdit={permissions.canEditScheduleAndTasks}
            locale={locale}
            onClose={() => setIsCountdownOpen(false)}
            onAddEvent={addCountdownEvent}
            onDeleteEvent={deleteCountdownEvent}
          />
        </>
      )}
    </>
  );
}
