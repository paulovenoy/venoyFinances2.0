import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import { formatDatePT } from '../utils/date';
import { DynamicIcon } from './DynamicIcon';
import {
  exportTransactionsToCSV,
  exportTransactionsToExcel,
  exportTransactionsToPDF,
} from '../services/export';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  FileText,
  Trash2,
  Edit,
  X,
  Layers,
} from 'lucide-react';
import type { Transaction } from '../types/finance';

export const TransactionsView: React.FC = () => {
  const {
    transactions,
    categories,
    paymentMethods,
    deleteTransaction,
    updateTransaction,
  } = useFinance();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'expense' | 'income' | 'transfer'>('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [isFilterDrawerOpen, setIsFilterDrawerOpen] = useState(false);

  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const filteredTransactions = transactions.filter((t) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = t.description.toLowerCase().includes(q);
      const matchNotes = (t.notes || '').toLowerCase().includes(q);
      if (!matchDesc && !matchNotes) return false;
    }

    if (selectedType !== 'all' && t.type !== selectedType) return false;
    if (selectedCategory && t.categoryId !== selectedCategory) return false;
    if (selectedPaymentMethod && t.paymentMethodId !== selectedPaymentMethod) return false;

    if (startDate) {
      if (t.date.slice(0, 10) < startDate) return false;
    }
    if (endDate) {
      if (t.date.slice(0, 10) > endDate) return false;
    }

    return true;
  });

  const handleExportCSV = () => {
    exportTransactionsToCSV(filteredTransactions, categories, paymentMethods);
  };

  const handleExportExcel = () => {
    exportTransactionsToExcel(filteredTransactions, categories, paymentMethods);
  };

  const handleExportPDF = () => {
    exportTransactionsToPDF(filteredTransactions, categories, paymentMethods);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTx) {
      updateTransaction(editingTx);
      setEditingTx(null);
    }
  };

  return (
    <div className="space-y-6 pb-28 pt-2 px-4 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-100">Extrato & Pesquisa</h2>
          <p className="text-xs text-zinc-400">Filtre, analise e exporte seus lançamentos</p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            title="Exportar CSV"
          >
            <Download size={14} className="text-emerald-400" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            title="Exportar Excel"
          >
            <FileSpreadsheet size={14} className="text-emerald-400" />
            <span>Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
            title="Exportar PDF"
          >
            <FileText size={14} className="text-rose-400" />
            <span>PDF</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Pesquisar por descrição, nota ou valor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl pl-10 pr-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          onClick={() => setIsFilterDrawerOpen(!isFilterDrawerOpen)}
          className={`px-4 py-3 rounded-2xl border flex items-center gap-2 text-xs font-bold transition-all ${
            isFilterDrawerOpen || selectedCategory || selectedPaymentMethod || selectedType !== 'all'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
              : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700'
          }`}
        >
          <Filter size={16} />
          <span className="hidden sm:inline">Filtros</span>
        </button>
      </div>

      {isFilterDrawerOpen && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-4 space-y-3 animate-slide-up shadow-xl">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <span className="text-xs font-bold uppercase text-zinc-400">Filtros Avançados</span>
            <button
              onClick={() => {
                setSelectedCategory('');
                setSelectedPaymentMethod('');
                setSelectedType('all');
                setStartDate('');
                setEndDate('');
              }}
              className="text-xs text-rose-400 hover:underline"
            >
              Limpar Filtros
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Tipo</label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="all">Todos os tipos</option>
                <option value="expense">💸 Gastos</option>
                <option value="income">💰 Receitas</option>
                <option value="transfer">🔄 Transferências</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Categoria</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="">Todas as categorias</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Forma de Pagamento</label>
              <select
                value={selectedPaymentMethod}
                onChange={(e) => setSelectedPaymentMethod(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
              >
                <option value="">Todas as formas</option>
                {paymentMethods.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Data Inicial</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-xs text-zinc-200 font-mono"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Data Final</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2 text-xs text-zinc-200 font-mono"
              />
            </div>
          </div>
        </div>
      )}

      <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-3">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <span className="text-xs font-bold uppercase text-zinc-400">
            Lançamentos Encontrados ({filteredTransactions.length})
          </span>
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Layers className="mx-auto text-zinc-600" size={32} />
            <p className="text-sm text-zinc-400">Nenhum lançamento encontrado para esses filtros.</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {filteredTransactions.map((tx) => {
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
                      <h4 className="text-sm font-bold text-zinc-100 truncate">{tx.description}</h4>
                      <p className="text-[11px] text-zinc-400 flex items-center gap-1.5 font-medium truncate">
                        <span>{cat?.name}</span>
                        <span>•</span>
                        <span>{pm?.name}</span>
                        <span>•</span>
                        <span className="font-mono text-zinc-500">{formatDatePT(tx.date)}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span
                        className={`text-sm font-black font-mono tracking-tight block ${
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

                    <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
                      <button
                        onClick={() => setEditingTx(tx)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => deleteTransaction(tx.id)}
                        className="p-1.5 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 rounded-lg transition-colors"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {editingTx && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-md space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100">Editar Lançamento</h3>
              <button onClick={() => setEditingTx(null)} className="text-zinc-400 hover:text-white">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Descrição</label>
                <input
                  type="text"
                  required
                  value={editingTx.description}
                  onChange={(e) => setEditingTx({ ...editingTx, description: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Valor (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={editingTx.amount}
                  onChange={(e) => setEditingTx({ ...editingTx, amount: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20"
              >
                Salvar Alterações
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
