import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { formatDatePT, getCurrentMonthYear, getDaysRemainingInMonth } from '../utils/date';
import { DynamicIcon } from './DynamicIcon';
import {
  TrendingDown,
  Wallet,
  CreditCard,
  AlertTriangle,
  ChevronRight,
  Sparkles,
  Zap,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const {
    transactions,
    paymentMethods,
    categories,
    budgets,
    settings,
    setActiveTab,
    setIsQuickEntryOpen,
    setIsShortcutsModalOpen,
  } = useFinance();

  const currentMonth = getCurrentMonthYear();
  const now = new Date();
  const todayDateStr = now.toISOString().slice(0, 10);

  // Calculations
  const spentToday = transactions
    .filter((t) => t.type === 'expense' && t.date.slice(0, 10) === todayDateStr)
    .reduce((sum, t) => sum + t.amount, 0);

  const spentThisMonth = transactions
    .filter((t) => t.type === 'expense' && (t.invoiceMonthYear === currentMonth || (!t.invoiceMonthYear && t.date.slice(0, 7) === currentMonth)))
    .reduce((sum, t) => sum + t.amount, 0);

  const incomeThisMonth = transactions
    .filter((t) => t.type === 'income' && t.date.slice(0, 7) === currentMonth)
    .reduce((sum, t) => sum + t.amount, 0);

  const monthBalance = incomeThisMonth - spentThisMonth;

  const creditCards = paymentMethods.filter((pm) => pm.type === 'credit' && pm.creditCard && !pm.isArchived);
  
  let totalCreditLimit = 0;
  let totalOpenInvoicesAmount = 0;

  creditCards.forEach((card) => {
    if (card.creditCard) {
      totalCreditLimit += card.creditCard.totalLimit;
      const cardUnpaidTxs = transactions.filter(
        (t) => t.paymentMethodId === card.id && !t.isPaid && t.type === 'expense'
      );
      totalOpenInvoicesAmount += cardUnpaidTxs.reduce((sum, t) => sum + t.amount, 0);
    }
  });

  const availableCreditLimit = Math.max(0, totalCreditLimit - totalOpenInvoicesAmount);

  // Top spending categories this month
  const categoryTotals: { [key: string]: number } = {};
  transactions
    .filter((t) => t.type === 'expense' && t.date.slice(0, 7) === currentMonth)
    .forEach((t) => {
      categoryTotals[t.categoryId] = (categoryTotals[t.categoryId] || 0) + t.amount;
    });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([catId, amount]) => ({
      category: categories.find((c) => c.id === catId),
      amount,
    }))
    .filter((item) => item.category !== undefined)
    .sort((a, b) => b.amount - a.amount);

  const daysLeft = getDaysRemainingInMonth();
  const overallLimit = settings.overallMonthlyBudget || 8500;
  const remainingBudget = Math.max(0, overallLimit - spentThisMonth);
  const dailyAllowance = remainingBudget / daysLeft;

  const alerts: { text: string; type: 'warning' | 'info' | 'alert' }[] = [];

  budgets.forEach((b) => {
    const cat = categories.find((c) => c.id === b.categoryId);
    const catSpent = categoryTotals[b.categoryId] || 0;
    if (cat && b.monthlyLimit > 0) {
      const pct = (catSpent / b.monthlyLimit) * 100;
      if (pct >= 100) {
        alerts.push({
          text: `Você ultrapassou 100% do orçamento de ${cat.name} (${formatCurrency(catSpent)} / ${formatCurrency(b.monthlyLimit)})`,
          type: 'alert',
        });
      } else if (pct >= 80) {
        alerts.push({
          text: `Você já utilizou ${pct.toFixed(0)}% do orçamento de ${cat.name}.`,
          type: 'warning',
        });
      }
    }
  });

  creditCards.forEach((card) => {
    if (card.creditCard) {
      const dueDay = card.creditCard.dueDay;
      const todayDay = now.getDate();
      const diff = dueDay - todayDay;
      if (diff >= 0 && diff <= 4) {
        alerts.push({
          text: `Fatura ${card.name} vence em ${diff === 0 ? 'HOJE' : `${diff} dia(s)`}.`,
          type: 'alert',
        });
      }
    }
  });

  const last7Days: { label: string; amount: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dayIso = d.toISOString().slice(0, 10);
    const dayLabel = d.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3);

    const daySpent = transactions
      .filter((t) => t.type === 'expense' && t.date.slice(0, 10) === dayIso)
      .reduce((sum, t) => sum + t.amount, 0);

    last7Days.push({ label: dayLabel, amount: daySpent });
  }

  const maxChartVal = Math.max(...last7Days.map((d) => d.amount), 100);

  return (
    <div className="space-y-6 pb-28 pt-2 px-4 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-emerald-950/60 via-zinc-900 to-teal-950/60 border border-emerald-500/30 rounded-3xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xl backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Zap size={22} className="animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              Atalhos iOS & Toque Atrás
              <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-extrabold px-2 py-0.5 rounded-full">
                Ativo
              </span>
            </h3>
            <p className="text-xs text-zinc-400">
              Toque duas vezes na parte de trás do seu iPhone para lançar em 5 segundos.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={() => setIsShortcutsModalOpen(true)}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-400 transition-all shadow-md shadow-emerald-500/20"
          >
            Configurar Atalho
          </button>
          <button
            onClick={() => setIsQuickEntryOpen(true)}
            className="px-3 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-semibold text-xs border border-zinc-700 transition-all"
          >
            Testar Agora
          </button>
        </div>
      </div>

      {alerts.length > 0 && (
        <div className="space-y-2">
          {alerts.map((alert, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border flex items-center gap-3 text-xs font-medium backdrop-blur-md transition-all ${
                alert.type === 'alert'
                  ? 'bg-rose-950/40 border-rose-800/50 text-rose-200'
                  : 'bg-amber-950/40 border-amber-800/50 text-amber-200'
              }`}
            >
              <AlertTriangle size={18} className="shrink-0 text-amber-400" />
              <span className="flex-1">{alert.text}</span>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-xl hover:border-zinc-700/80 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Gasto Hoje</span>
            <div className="p-1.5 rounded-xl bg-rose-500/10 text-rose-400">
              <TrendingDown size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-black text-zinc-100 tracking-tight">
              {formatCurrency(spentToday)}
            </span>
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">Lançamentos de hoje</p>
          </div>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-xl hover:border-zinc-700/80 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Gasto no Mês</span>
            <div className="p-1.5 rounded-xl bg-rose-500/10 text-rose-400">
              <ArrowDownRight size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-black text-rose-400 tracking-tight">
              {formatCurrency(spentThisMonth)}
            </span>
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">Total no mês corrente</p>
          </div>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-xl hover:border-zinc-700/80 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Recebido</span>
            <div className="p-1.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <ArrowUpRight size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span className="text-xl sm:text-2xl font-black text-emerald-400 tracking-tight">
              {formatCurrency(incomeThisMonth)}
            </span>
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">Receitas acumuladas</p>
          </div>
        </div>

        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-4 flex flex-col justify-between shadow-lg backdrop-blur-xl hover:border-zinc-700/80 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-[11px] font-semibold uppercase tracking-wider">Saldo do Mês</span>
            <div className="p-1.5 rounded-xl bg-teal-500/10 text-teal-400">
              <Wallet size={16} />
            </div>
          </div>
          <div className="mt-3">
            <span
              className={`text-xl sm:text-2xl font-black tracking-tight ${
                monthBalance >= 0 ? 'text-teal-300' : 'text-rose-400'
              }`}
            >
              {formatCurrency(monthBalance)}
            </span>
            <p className="text-[11px] text-zinc-500 font-medium mt-0.5">Receitas - Gastos</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          onClick={() => setActiveTab('cards')}
          className="bg-gradient-to-br from-purple-950/40 via-zinc-900 to-indigo-950/40 border border-purple-800/40 rounded-3xl p-5 shadow-xl cursor-pointer hover:border-purple-600/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <CreditCard size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-100 group-hover:text-purple-300 transition-colors">
                  Cartões & Faturas Abertas
                </h4>
                <p className="text-xs text-zinc-400">Limite total: {formatCurrency(totalCreditLimit)}</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-purple-400 group-hover:translate-x-1 transition-transform" />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="bg-zinc-950/60 rounded-2xl p-3 border border-purple-900/30">
              <span className="text-[10px] text-purple-300 uppercase font-bold tracking-wider">
                Faturas Abertas
              </span>
              <p className="text-lg font-black text-rose-400 mt-0.5">
                {formatCurrency(totalOpenInvoicesAmount)}
              </p>
            </div>
            <div className="bg-zinc-950/60 rounded-2xl p-3 border border-purple-900/30">
              <span className="text-[10px] text-purple-300 uppercase font-bold tracking-wider">
                Limite Disponível
              </span>
              <p className="text-lg font-black text-emerald-400 mt-0.5">
                {formatCurrency(availableCreditLimit)}
              </p>
            </div>
          </div>
        </div>

        <div
          onClick={() => setActiveTab('planning')}
          className="bg-gradient-to-br from-sky-950/40 via-zinc-900 to-blue-950/40 border border-sky-800/40 rounded-3xl p-5 shadow-xl cursor-pointer hover:border-sky-600/60 transition-all group"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2.5 rounded-2xl bg-sky-500/20 text-sky-300 border border-sky-500/30">
                <Sparkles size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-zinc-100 group-hover:text-sky-300 transition-colors">
                  Sugestão de Limite Diário
                </h4>
                <p className="text-xs text-zinc-400">{daysLeft} dias restantes no mês</p>
              </div>
            </div>
            <ChevronRight size={18} className="text-sky-400 group-hover:translate-x-1 transition-transform" />
          </div>

          <div className="bg-zinc-950/60 rounded-2xl p-3 border border-sky-900/30">
            <p className="text-xs text-zinc-300 font-medium">
              Você ainda pode gastar até{' '}
              <strong className="text-sky-300 text-lg font-black">{formatCurrency(dailyAllowance)}</strong> / dia sem
              estourar seu orçamento mensal.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-zinc-100">Evolução dos Gastos</h3>
            <p className="text-xs text-zinc-400">Últimos 7 dias de atividades</p>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-zinc-800 text-emerald-400 border border-zinc-700/60">
            Esta semana
          </span>
        </div>

        <div className="h-44 w-full pt-4 relative flex items-end justify-between gap-2 px-2">
          {last7Days.map((day, idx) => {
            const heightPct = Math.max(8, (day.amount / maxChartVal) * 100);
            return (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end">
                <span className="text-[10px] font-bold text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity bg-zinc-950 px-1.5 py-0.5 rounded border border-zinc-800">
                  {formatCurrency(day.amount)}
                </span>

                <div className="w-full max-w-[28px] bg-zinc-950 rounded-2xl overflow-hidden p-0.5 border border-zinc-800 flex items-end h-full">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full bg-gradient-to-t from-emerald-600 to-teal-400 rounded-xl transition-all duration-500 group-hover:from-emerald-400 group-hover:to-teal-300"
                  />
                </div>

                <span className="text-[11px] font-semibold text-zinc-400 capitalize">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-zinc-100">Maiores Despesas por Categoria</h3>
            <p className="text-xs text-zinc-400">Distribuição no mês corrente</p>
          </div>
          <button
            onClick={() => setActiveTab('planning')}
            className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            Ver Orçamentos <ChevronRight size={14} />
          </button>
        </div>

        <div className="space-y-3 pt-1">
          {sortedCategories.slice(0, 5).map(({ category, amount }) => {
            const pct = spentThisMonth > 0 ? (amount / spentThisMonth) * 100 : 0;
            return (
              <div key={category!.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-semibold text-zinc-200">
                    <div
                      className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-sm"
                      style={{ backgroundColor: category!.color }}
                    >
                      <DynamicIcon name={category!.icon} size={15} />
                    </div>
                    <span>{category!.name}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-zinc-400">{pct.toFixed(0)}%</span>
                    <strong className="text-zinc-100 font-bold">{formatCurrency(amount)}</strong>
                  </div>
                </div>

                <div className="h-2 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800/80">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: category!.color }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-extrabold text-zinc-100">Últimos Lançamentos</h3>
            <p className="text-xs text-zinc-400">Histórico recente de atividades</p>
          </div>
          <button
            onClick={() => setActiveTab('transactions')}
            className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
          >
            Ver Extrato <ChevronRight size={14} />
          </button>
        </div>

        <div className="divide-y divide-zinc-800/60">
          {transactions.slice(0, 6).map((tx) => {
            const cat = categories.find((c) => c.id === tx.categoryId);
            const pm = paymentMethods.find((p) => p.id === tx.paymentMethodId);

            return (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3 group">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-md"
                    style={{ backgroundColor: cat?.color || '#71717A' }}
                  >
                    <DynamicIcon name={cat?.icon || 'CircleDollarSign'} size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-zinc-100 truncate group-hover:text-emerald-400 transition-colors">
                      {tx.description}
                    </h4>
                    <p className="text-[11px] text-zinc-400 flex items-center gap-1.5 font-medium truncate">
                      <span>{cat?.name}</span>
                      <span>•</span>
                      <span>{pm?.name}</span>
                      <span>•</span>
                      <span className="font-mono text-zinc-500">{formatDatePT(tx.date)}</span>
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span
                    className={`text-sm font-black font-mono tracking-tight ${
                      tx.type === 'expense'
                        ? 'text-rose-400'
                        : tx.type === 'income'
                        ? 'text-emerald-400'
                        : 'text-sky-400'
                    }`}
                  >
                    {tx.type === 'expense' ? `- ${formatCurrency(tx.amount)}` : `+ ${formatCurrency(tx.amount)}`}
                  </span>
                  {tx.installments && (
                    <p className="text-[10px] text-purple-400 font-semibold">
                      {tx.installments.current}/{tx.installments.total}x
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
