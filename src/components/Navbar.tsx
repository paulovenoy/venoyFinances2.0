import React from 'react';
import { useFinance } from '../context/FinanceContext';
import {
  LayoutDashboard,
  CreditCard,
  PlusCircle,
  PieChart,
  Settings,
  Zap,
  Lock,
  Layers,
} from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    setIsQuickEntryOpen,
    setIsShortcutsModalOpen,
    setIsWidgetSimulatorOpen,
    setIsLocked,
    settings,
  } = useFinance();

  return (
    <>
      {/* Top Bar Header */}
      <header className="sticky top-0 z-30 bg-zinc-950/80 backdrop-blur-xl border-b border-zinc-800/80 px-4 py-3">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
              <div className="w-full h-full bg-zinc-950 rounded-[10px] flex items-center justify-center">
                <span className="text-emerald-400 font-black text-lg tracking-tighter">V</span>
              </div>
            </div>
            <div>
              <h1 className="text-base font-extrabold text-zinc-100 tracking-tight leading-none flex items-center gap-1.5">
                Venoy
                <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-bold border border-zinc-700/50">
                  Finance
                </span>
              </h1>
              <p className="text-[10px] text-zinc-400 font-medium">iPhone Financial Control</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsWidgetSimulatorOpen(true)}
              className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white transition-colors flex items-center gap-1 text-xs font-semibold"
              title="Simulador de Widgets iOS"
            >
              <Layers size={15} className="text-emerald-400" />
              <span className="hidden sm:inline">Widgets iOS</span>
            </button>

            <button
              onClick={() => setIsShortcutsModalOpen(true)}
              className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 transition-colors flex items-center gap-1 text-xs font-semibold"
              title="Atalhos do iOS & Toque Atrás"
            >
              <Zap size={15} />
              <span className="hidden sm:inline">Toque Atrás</span>
            </button>

            {settings.isPasscodeProtected && (
              <button
                onClick={() => setIsLocked(true)}
                className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
                title="Bloquear App"
              >
                <Lock size={15} />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Bottom Floating Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 px-3 pt-1 pb-[max(12px,env(safe-area-inset-bottom))] pointer-events-none">
        <div className="max-w-md mx-auto bg-zinc-900/90 backdrop-blur-2xl border border-zinc-800/90 rounded-3xl p-1.5 shadow-2xl pointer-events-auto flex items-center justify-around">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 transition-all ${
              activeTab === 'dashboard'
                ? 'bg-zinc-800/80 text-emerald-400 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <LayoutDashboard size={20} />
            <span className="text-[10px]">Início</span>
          </button>

          <button
            onClick={() => setActiveTab('cards')}
            className={`flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 transition-all ${
              activeTab === 'cards'
                ? 'bg-zinc-800/80 text-purple-400 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <CreditCard size={20} />
            <span className="text-[10px]">Cartões</span>
          </button>

          <button
            onClick={() => setIsQuickEntryOpen(true)}
            className="flex-1 py-1 flex flex-col items-center gap-0.5 text-zinc-100 group"
          >
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-zinc-950 flex items-center justify-center shadow-lg shadow-emerald-500/30 group-hover:scale-105 group-active:scale-95 transition-transform">
              <PlusCircle size={26} className="stroke-[2.5]" />
            </div>
          </button>

          <button
            onClick={() => setActiveTab('planning')}
            className={`flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 transition-all ${
              activeTab === 'planning'
                ? 'bg-zinc-800/80 text-sky-400 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <PieChart size={20} />
            <span className="text-[10px]">Planejar</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex-1 py-2 rounded-2xl flex flex-col items-center gap-1 transition-all ${
              activeTab === 'settings'
                ? 'bg-zinc-800/80 text-amber-400 font-bold shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Settings size={20} />
            <span className="text-[10px]">Config</span>
          </button>
        </div>
      </nav>
    </>
  );
};
