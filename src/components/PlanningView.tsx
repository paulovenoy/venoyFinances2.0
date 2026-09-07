import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { getCurrentMonthYear, getDaysRemainingInMonth } from '../utils/date';
import { DynamicIcon } from './DynamicIcon';
import confetti from 'canvas-confetti';
import {
  Target,
  Sparkles,
  Plus,
  Edit2,
  X,
} from 'lucide-react';

export const PlanningView: React.FC = () => {
  const {
    categories,
    budgets,
    goals,
    transactions,
    settings,
    updateBudget,
    addGoal,
    depositToGoal,
  } = useFinance();

  const currentMonth = getCurrentMonthYear();
  const daysRemaining = getDaysRemainingInMonth();

  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [tempLimit, setTempLimit] = useState<string>('');

  const [isNewGoalModalOpen, setIsNewGoalModalOpen] = useState<boolean>(false);
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('10000');
  const [goalDate, setGoalDate] = useState('2026-12-31');

  const [depositGoalId, setDepositGoalId] = useState<string | null>(null);
  const [depositAmount, setDepositAmount] = useState<string>('500');

  // Calculations
  const spentThisMonth = transactions
    .filter((t) => t.type === 'expense' && (t.invoiceMonthYear === currentMonth || (!t.invoiceMonthYear && t.date.slice(0, 7) === currentMonth)))
    .reduce((sum, t) => sum + t.amount, 0);

  const overallBudget = settings.overallMonthlyBudget || 8500;
  const remainingOverall = Math.max(0, overallBudget - spentThisMonth);
  const dailySuggestedAllowance = remainingOverall / daysRemaining;

  // Category spending breakdown for this month
  const categorySpentMap: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === 'expense' && t.date.slice(0, 7) === currentMonth)
    .forEach((t) => {
      categorySpentMap[t.categoryId] = (categorySpentMap[t.categoryId] || 0) + t.amount;
    });

  const handleSaveBudget = (catId: string) => {
    const limitNum = parseFloat(tempLimit);
    if (!isNaN(limitNum)) {
      updateBudget(catId, limitNum);
    }
    setEditingCategoryId(null);
  };

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName) return;

    addGoal({
      name: goalName,
      targetAmount: parseFloat(goalTarget) || 1000,
      currentAmount: 0,
      targetDate: goalDate,
      color: '#10B981',
      icon: 'ShieldCheck',
    });

    setIsNewGoalModalOpen(false);
  };

  const handleMakeDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!depositGoalId) return;

    const amt = parseFloat(depositAmount);
    if (amt > 0) {
      depositToGoal(depositGoalId, amt);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
      setDepositGoalId(null);
    }
  };

  return (
    <div className="space-y-6 pb-28 pt-2 px-4 max-w-5xl mx-auto">
      <div>
        <h2 className="text-xl font-extrabold text-zinc-100">Planejamento Financeiro Mensal</h2>
        <p className="text-xs text-zinc-400">Defina metas, limites por categoria e acompanhe seus gastos diários</p>
      </div>

      <div className="bg-gradient-to-r from-emerald-950/60 via-zinc-900 to-teal-950/60 border border-emerald-500/30 rounded-3xl p-5 shadow-xl backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs uppercase font-extrabold text-emerald-400 tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} />
              Calculadora de Limite Diário
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-black text-white">{formatCurrency(dailySuggestedAllowance)}</span>
              <span className="text-xs text-emerald-300 font-bold">/ dia</span>
            </div>
            <p className="text-xs text-zinc-300">
              Valor disponível até o fim do mês: <strong className="text-white">{formatCurrency(remainingOverall)}</strong> ({daysRemaining} dias restantes)
            </p>
          </div>

          <div className="bg-zinc-950/80 p-3 rounded-2xl border border-emerald-900/40 text-right w-full sm:w-auto">
            <span className="text-[10px] text-zinc-400 font-semibold uppercase block">Orçamento Geral</span>
            <span className="text-base font-black text-zinc-100 font-mono">{formatCurrency(overallBudget)}</span>
            <div className="text-[10px] text-rose-400 font-medium">
              Gasto no mês: {formatCurrency(spentThisMonth)} ({((spentThisMonth / overallBudget) * 100).toFixed(0)}%)
            </div>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-zinc-100">Limites por Categoria</h3>
            <p className="text-xs text-zinc-400">Comparação entre o planejado e o realizado neste mês</p>
          </div>
        </div>

        <div className="space-y-4">
          {categories
            .filter((c) => c.type === 'expense' || c.type === 'both')
            .map((cat) => {
              const budgetObj = budgets.find((b) => b.categoryId === cat.id);
              const limit = budgetObj?.monthlyLimit || 0;
              const spent = categorySpentMap[cat.id] || 0;
              const pct = limit > 0 ? (spent / limit) * 100 : 0;
              const isOver = pct >= 100;
              const isWarning = pct >= 80 && !isOver;

              return (
                <div key={cat.id} className="p-3.5 bg-zinc-950/70 border border-zinc-800/80 rounded-2xl space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center text-white shadow-sm"
                        style={{ backgroundColor: cat.color }}
                      >
                        <DynamicIcon name={cat.icon} size={16} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-zinc-200">{cat.name}</h4>
                        <p className="text-[10px] text-zinc-400 font-mono">
                          Gasto: {formatCurrency(spent)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {editingCategoryId === cat.id ? (
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            value={tempLimit}
                            onChange={(e) => setTempLimit(e.target.value)}
                            placeholder="Novo Limite R$"
                            className="w-24 bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-xs text-white font-mono focus:outline-none"
                          />
                          <button
                            onClick={() => handleSaveBudget(cat.id)}
                            className="px-2 py-1 bg-emerald-500 text-zinc-950 font-bold text-xs rounded-lg"
                          >
                            Salvar
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-zinc-300">
                            {limit > 0 ? formatCurrency(limit) : 'Sem limite'}
                          </span>
                          <button
                            onClick={() => {
                              setEditingCategoryId(cat.id);
                              setTempLimit(limit ? String(limit) : '');
                            }}
                            className="p-1 text-zinc-500 hover:text-zinc-300 rounded transition-colors"
                          >
                            <Edit2 size={13} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {limit > 0 && (
                    <div className="space-y-1">
                      <div className="h-2.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800 flex">
                        <div
                          style={{ width: `${Math.min(100, pct)}%` }}
                          className={`h-full rounded-full transition-all duration-500 ${
                            isOver
                              ? 'bg-rose-500'
                              : isWarning
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[10px]">
                        <span
                          className={`font-semibold ${
                            isOver ? 'text-rose-400' : isWarning ? 'text-amber-400' : 'text-zinc-500'
                          }`}
                        >
                          {pct.toFixed(0)}% utilizado
                        </span>
                        <span className="text-zinc-500 font-mono">
                          Restam: {formatCurrency(Math.max(0, limit - spent))}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      </div>

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-zinc-100">Metas de Economia</h3>
            <p className="text-xs text-zinc-400">Acompanhe e faça aportes nas suas conquistas</p>
          </div>

          <button
            onClick={() => setIsNewGoalModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-emerald-500/20"
          >
            <Plus size={16} />
            <span>Nova Meta</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {goals.map((goal) => {
            const pct = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
            return (
              <div
                key={goal.id}
                className="bg-zinc-950/80 border border-zinc-800 rounded-2xl p-4 space-y-3 shadow-lg relative overflow-hidden"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-md"
                      style={{ backgroundColor: goal.color }}
                    >
                      <DynamicIcon name={goal.icon} size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-zinc-100">{goal.name}</h4>
                      <p className="text-[11px] text-zinc-400">Objetivo: {new Date(goal.targetDate).toLocaleDateString('pt-BR')}</p>
                    </div>
                  </div>

                  <button
                    onClick={() => setDepositGoalId(goal.id)}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs border border-emerald-500/30 hover:bg-emerald-500/30 transition-colors"
                  >
                    + Aportar
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-emerald-400">{formatCurrency(goal.currentAmount)}</span>
                    <span className="text-zinc-400">Meta: {formatCurrency(goal.targetAmount)}</span>
                  </div>

                  <div className="h-2.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                    <div
                      style={{ width: `${pct}%`, backgroundColor: goal.color }}
                      className="h-full rounded-full transition-all duration-500"
                    />
                  </div>

                  <div className="text-[10px] text-right font-bold text-zinc-400">
                    {pct.toFixed(1)}% conquistado
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {isNewGoalModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-md space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Target size={18} className="text-emerald-400" />
                Criar Meta de Economia
              </h3>
              <button onClick={() => setIsNewGoalModalOpen(false)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateGoal} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Nome da Meta</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Viagem Japão, Entrada de Carro"
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Valor Alvo (R$)</label>
                  <input
                    type="number"
                    required
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Data Limite</label>
                  <input
                    type="date"
                    required
                    value={goalDate}
                    onChange={(e) => setGoalDate(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
              >
                Salvar Meta
              </button>
            </form>
          </div>
        </div>
      )}

      {depositGoalId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-sm space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <Sparkles size={18} className="text-emerald-400" />
                Registrar Aporte na Meta
              </h3>
              <button onClick={() => setDepositGoalId(null)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleMakeDeposit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Valor do Aporte (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={depositAmount}
                  onChange={(e) => setDepositAmount(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-lg font-black text-emerald-400 font-mono focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all"
              >
                Confirmar Aporte 🎉
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
