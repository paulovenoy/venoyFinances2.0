import React from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { CreditCardsView } from './components/CreditCardsView';
import { PlanningView } from './components/PlanningView';
import { SettingsView } from './components/SettingsView';
import { TransactionsView } from './components/TransactionsView';
import { QuickExpenseModal } from './components/QuickExpenseModal';
import { ShortcutsGuideModal } from './components/ShortcutsGuideModal';
import { IOSWidgetSimulator } from './components/IOSWidgetSimulator';
import { FaceIDLockScreen } from './components/FaceIDLockScreen';
import { Toast } from './components/Toast';

const MainContent: React.FC = () => {
  const { activeTab } = useFinance();

  return (
    <main className="flex-1 w-full max-w-full overflow-x-hidden">
      {activeTab === 'dashboard' && <Dashboard />}
      {activeTab === 'cards' && <CreditCardsView />}
      {activeTab === 'planning' && <PlanningView />}
      {activeTab === 'settings' && <SettingsView />}
      {activeTab === 'transactions' && <TransactionsView />}
    </main>
  );
};

export function App() {
  return (
    <FinanceProvider>
      <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-zinc-950 text-zinc-100 flex flex-col font-sans relative selection:bg-emerald-500 selection:text-white">
        <Toast />
        <Navbar />
        <MainContent />
        <QuickExpenseModal />
        <ShortcutsGuideModal />
        <IOSWidgetSimulator />
        <FaceIDLockScreen />
      </div>
    </FinanceProvider>
  );
}

export default App;
