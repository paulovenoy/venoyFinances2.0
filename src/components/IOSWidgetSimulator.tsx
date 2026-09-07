import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { getCurrentMonthYear } from '../utils/date';
import { X, Layers, Zap } from 'lucide-react';

export const IOSWidgetSimulator: React.FC = () => {
  const {
    isWidgetSimulatorOpen,
    setIsWidgetSimulatorOpen,
    transactions,
    paymentMethods,
    goals,
    setIsQuickEntryOpen,
  } = useFinance();

  const [widgetSize, setWidgetSize] = useState<'small' | 'medium' | 'large'>('medium');

  if (!isWidgetSimulatorOpen) return null;

  const currentMonth = getCurrentMonthYear();
  const todayDateStr = new Date().toISOString().slice(0, 10);

  const spentToday = transactions
    .filter((t) => t.type === 'expense' && t.date.slice(0, 10) === todayDateStr)
    .reduce((sum, t) => sum + t.amount, 0);

  const spentThisMonth = transactions
    .filter((t) => t.type === 'expense' && (t.invoiceMonthYear === currentMonth || (!t.invoiceMonthYear && t.date.slice(0, 7) === currentMonth)))
    .reduce((sum, t) => sum + t.amount, 0);

  const incomeThisMonth = transactions
    .filter((t) => t.type === 'income' && t.date.slice(0, 7) === currentMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const creditCards = paymentMethods.filter((pm) => pm.type === 'credit' && pm.creditCard && !pm.isArchived);
  let totalOpenInvoices = 0;
  creditCards.forEach((card) => {
    const cardUnpaidTxs = transactions.filter(
      (t) => t.paymentMethodId === card.id && !t.isPaid && t.type === 'expense'
    );
    totalOpenInvoices += cardUnpaidTxs.reduce((sum, t) => sum + t.amount, 0);
  });

  const goal = goals[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-lg space-y-5 shadow-2xl animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center">
              <Layers size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-100">Widgets da Tela Inicial do iOS</h3>
              <p className="text-xs text-zinc-400">Pré-visualização em tempo real dos Widgets do Venoy</p>
            </div>
          </div>
          <button
            onClick={() => setIsWidgetSimulatorOpen(false)}
            className="w-8 h-8 rounded-full bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        {/* Size Picker */}
        <div className="flex justify-center gap-2 p-1 bg-zinc-950 rounded-2xl border border-zinc-800">
          <button
            onClick={() => setWidgetSize('small')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              widgetSize === 'small'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Pequeno (2x2)
          </button>
          <button
            onClick={() => setWidgetSize('medium')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              widgetSize === 'medium'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Médio (4x2)
          </button>
          <button
            onClick={() => setWidgetSize('large')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              widgetSize === 'large'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Grande (4x4)
          </button>
        </div>

        {/* Canvas */}
        <div className="bg-gradient-to-br from-indigo-950 via-zinc-950 to-purple-950 p-6 rounded-3xl border border-zinc-800 shadow-2xl flex items-center justify-center min-h-[260px] relative overflow-hidden">
          {widgetSize === 'small' && (
            <div className="w-40 h-40 bg-zinc-900/90 backdrop-blur-2xl border border-zinc-700/60 rounded-3xl p-4 flex flex-col justify-between shadow-2xl text-zinc-100">
              <div className="flex items-center justify-between">
                <div className="w-6 h-6 rounded-lg bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center">
                  V
                </div>
                <span className="text-[10px] font-bold uppercase text-zinc-400">Venoy</span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-rose-400 block">Gasto Hoje</span>
                <span className="text-xl font-black font-mono tracking-tight">{formatCurrency(spentToday)}</span>
              </div>

              <button
                onClick={() => {
                  setIsWidgetSimulatorOpen(false);
                  setIsQuickEntryOpen(true);
                }}
                className="w-full py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-[11px] border border-emerald-500/30 flex items-center justify-center gap-1"
              >
                <Zap size={12} />
                + Lançar
              </button>
            </div>
          )}

          {widgetSize === 'medium' && (
            <div className="w-full max-w-sm h-40 bg-zinc-900/90 backdrop-blur-2xl border border-zinc-700/60 rounded-3xl p-4 flex flex-col justify-between shadow-2xl text-zinc-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center">
                    V
                  </div>
                  <span className="text-xs font-bold text-zinc-200">Venoy Finance</span>
                </div>
                <span className="text-[10px] text-zinc-400 font-mono">Hoje</span>
              </div>

              <div className="grid grid-cols-2 gap-3 my-auto">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">Gasto no Mês</span>
                  <span className="text-lg font-black text-rose-400 font-mono tracking-tight">
                    {formatCurrency(spentThisMonth)}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400 block">Faturas Abertas</span>
                  <span className="text-lg font-black text-purple-400 font-mono tracking-tight">
                    {formatCurrency(totalOpenInvoices)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] border-t border-zinc-800 pt-2 text-zinc-400 font-mono">
                <span>Saldo Mês: <strong className="text-emerald-400">{formatCurrency(incomeThisMonth - spentThisMonth)}</strong></span>
                <button
                  onClick={() => {
                    setIsWidgetSimulatorOpen(false);
                    setIsQuickEntryOpen(true);
                  }}
                  className="text-emerald-400 font-bold hover:underline"
                >
                  + Lançamento Rápido
                </button>
              </div>
            </div>
          )}

          {widgetSize === 'large' && (
            <div className="w-full max-w-sm h-72 bg-zinc-900/90 backdrop-blur-2xl border border-zinc-700/60 rounded-3xl p-4 flex flex-col justify-between shadow-2xl text-zinc-100 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-lg bg-emerald-500 text-zinc-950 font-black text-xs flex items-center justify-center">
                    V
                  </div>
                  <span className="text-xs font-bold text-zinc-200">Venoy Finance Widget</span>
                </div>
                <span className="text-[10px] text-emerald-400 font-bold uppercase">Ao Vivo</span>
              </div>

              <div className="grid grid-cols-2 gap-2 bg-zinc-950/80 p-3 rounded-2xl border border-zinc-800">
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Total Gastos</span>
                  <p className="text-base font-black text-rose-400 font-mono">{formatCurrency(spentThisMonth)}</p>
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-zinc-400">Recebido</span>
                  <p className="text-base font-black text-emerald-400 font-mono">{formatCurrency(incomeThisMonth)}</p>
                </div>
              </div>

              {goal && (
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-300 font-bold">{goal.name}</span>
                    <span className="text-emerald-400 font-mono font-bold">{formatCurrency(goal.currentAmount)}</span>
                  </div>
                  <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                    <div
                      style={{ width: `${(goal.currentAmount / goal.targetAmount) * 100}%` }}
                      className="h-full bg-emerald-500 rounded-full"
                    />
                  </div>
                </div>
              )}

              <button
                onClick={() => {
                  setIsWidgetSimulatorOpen(false);
                  setIsQuickEntryOpen(true);
                }}
                className="w-full py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 text-zinc-950 font-black text-xs shadow-lg shadow-emerald-500/20"
              >
                + Registrar Gasto no Venoy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
