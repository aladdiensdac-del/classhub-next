'use client';

import { useCallback } from 'react';
import { Locale } from '@/domain/entities/classHub';
import { TRANSLATIONS } from '@/domain/services/i18n';
import { AkunTab } from '@/presentation/components/AkunTab';
import { AuthModal } from '@/presentation/components/AuthModal';
import { BerandaTab } from '@/presentation/components/BerandaTab';
import { Header } from '@/presentation/components/Header';
import { KasTab } from '@/presentation/components/KasTab';
import { KelompokTab } from '@/presentation/components/KelompokTab';
import { MobileNav } from '@/presentation/components/MobileNav';
import { Sidebar } from '@/presentation/components/Sidebar';
import { Toast } from '@/presentation/components/Toast';
import { useClassHub } from '@/presentation/hooks/useClassHub';
import { useLanguage } from '@/presentation/hooks/useLanguage';
import { useTheme } from '@/presentation/hooks/useTheme';

export function ClassHubApp() {
  const { locale, setLocale } = useLanguage();

  const {
    state,
    user,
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
    addScheduleItem,
    updateScheduleItem,
    deleteScheduleItem,
    addTask,
    toggleTask,
    deleteTask,
    addTransaction,
    deleteTransaction,
    addParticipants,
    removeParticipant,
    clearParticipants,
    setGroupCount,
    spinGroups,
    resetGroups,
    prepareIndividualSpin,
    completeIndividualSpin,
  } = useClassHub(locale);

  const { theme, toggleTheme, mounted } = useTheme();

  const handleChangeLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      setLocale(next);
      showToast(TRANSLATIONS[next].toast.languageChanged, 'success');
    },
    [locale, setLocale, showToast]
  );

  return (
    <>
      <Toast toast={toast} />
      <AuthModal
        isOpen={user === null}
        locale={locale}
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
        onChangeDay={changeDay}
        onToggleTheme={toggleTheme}
      />

      <div className="max-w-6xl mx-auto px-4 pt-6 sm:pt-8 pb-12 flex flex-col md:flex-row gap-6 items-start">
        <Sidebar
          user={user}
          permissions={permissions}
          activeTab={activeTab}
          locale={locale}
          onSelectTab={setActiveTab}
        />

        <main className="flex-1 w-full min-w-0">
          {activeTab === 'beranda' && (
            <BerandaTab
              currentDay={currentDay}
              schedule={state.schedule}
              tasks={state.tasks}
              canEdit={permissions.canEditScheduleAndTasks}
              locale={locale}
              onChangeDay={changeDay}
              onTogglePiket={togglePiket}
              onAddScheduleItem={addScheduleItem}
              onUpdateScheduleItem={updateScheduleItem}
              onDeleteScheduleItem={deleteScheduleItem}
              onAddTask={addTask}
              onToggleTask={toggleTask}
              onDeleteTask={deleteTask}
            />
          )}

          {activeTab === 'kas' && (
            <KasTab
              transactions={state.transactions}
              canEditKas={permissions.canEditKas}
              locale={locale}
              onAddTransaction={addTransaction}
              onDeleteTransaction={deleteTransaction}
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

          {activeTab === 'akun' && (
            <AkunTab
              user={user}
              permissions={permissions}
              locale={locale}
              theme={theme}
              mounted={mounted}
              onChangeLocale={handleChangeLocale}
              onToggleTheme={toggleTheme}
              onLogout={logout}
            />
          )}
        </main>
      </div>

      <MobileNav activeTab={activeTab} locale={locale} onSelectTab={setActiveTab} />
    </>
  );
}
