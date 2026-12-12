'use client';

import { AuthModal } from '@/presentation/components/AuthModal';
import { BerandaTab } from '@/presentation/components/BerandaTab';
import { Header } from '@/presentation/components/Header';
import { KasTab } from '@/presentation/components/KasTab';
import { KelompokTab } from '@/presentation/components/KelompokTab';
import { MobileNav } from '@/presentation/components/MobileNav';
import { Sidebar } from '@/presentation/components/Sidebar';
import { Toast } from '@/presentation/components/Toast';
import { useClassHub } from '@/presentation/hooks/useClassHub';
import { useTheme } from '@/presentation/hooks/useTheme';

export function ClassHubApp() {
  const {
    state,
    user,
    permissions,
    activeTab,
    setActiveTab,
    currentDay,
    changeDay,
    toast,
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
  } = useClassHub();

  const { theme, toggleTheme, mounted } = useTheme();

  return (
    <>
      <Toast toast={toast} />
      <AuthModal isOpen={user === null} onLogin={login} />

      <Header
        user={user}
        permissions={permissions}
        currentDay={currentDay}
        theme={theme}
        mounted={mounted}
        onChangeDay={changeDay}
        onToggleTheme={toggleTheme}
        onLogout={logout}
      />

      <div className="max-w-6xl mx-auto px-4 pt-6 sm:pt-8 pb-12 flex flex-col md:flex-row gap-6 items-start">
        <Sidebar
          user={user}
          permissions={permissions}
          activeTab={activeTab}
          onSelectTab={setActiveTab}
        />

        <main className="flex-1 w-full min-w-0">
          {activeTab === 'beranda' && (
            <BerandaTab
              currentDay={currentDay}
              schedule={state.schedule}
              tasks={state.tasks}
              canEdit={permissions.canEditScheduleAndTasks}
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
        </main>
      </div>

      <MobileNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </>
  );
}
