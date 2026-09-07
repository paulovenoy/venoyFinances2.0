import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/currency';
import {
  formatMonthYearPT,
  getCurrentMonthYear,
  getInvoiceDates,
} from '../utils/date';
import {
  CreditCard,
  CheckCircle2,
  Plus,
  ShieldCheck,
  X,
} from 'lucide-react';

export const CreditCardsView: React.FC = () => {
  const {
    paymentMethods,
    transactions,
    payCreditCardInvoice,
    addPaymentMethod,
  } = useFinance();

  const currentMonthYear = getCurrentMonthYear();
  const creditCards = paymentMethods.filter((pm) => pm.type === 'credit' && pm.creditCard && !pm.isArchived);

  const [selectedCardId, setSelectedCardId] = useState<string>(creditCards[0]?.id || '');
  const [selectedTab, setSelectedTab] = useState<'current' | 'next' | 'all'>('current');
  const [isPayModalOpen, setIsPayModalOpen] = useState<boolean>(false);
  const [paySourceAccountId, setPaySourceAccountId] = useState<string>('');
  const [isAddCardModalOpen, setIsAddCardModalOpen] = useState<boolean>(false);

  // New Card Form state
  const [cardName, setCardName] = useState('');
  const [bankName, setBankName] = useState('');
  const [flag, setFlag] = useState<'mastercard' | 'visa' | 'elo' | 'amex' | 'hipercard'>('mastercard');
  const [lastFourDigits, setLastFourDigits] = useState('');
  const [totalLimit, setTotalLimit] = useState('5000');
  const [closingDay, setClosingDay] = useState(10);
  const [dueDay, setDueDay] = useState(17);
  const [cardColor, setCardColor] = useState('#820AD1');

  const activeCard = creditCards.find((c) => c.id === selectedCardId) || creditCards[0];

  const bankAccounts = paymentMethods.filter((pm) => pm.accountBalance !== undefined && !pm.isArchived);

  const getNextMonthYear = (my: string) => {
    const [y, m] = my.split('-').map((v) => parseInt(v, 10));
    let nextM = m + 1;
    let nextY = y;
    if (nextM > 12) {
      nextM = 1;
      nextY += 1;
    }
    return `${nextY}-${String(nextM).padStart(2, '0')}`;
  };

  const targetInvoiceMonthYear =
    selectedTab === 'current'
      ? currentMonthYear
      : selectedTab === 'next'
      ? getNextMonthYear(currentMonthYear)
      : currentMonthYear;

  const activeCardTransactions = activeCard
    ? transactions.filter(
        (t) => t.paymentMethodId === activeCard.id && t.type === 'expense' && t.invoiceMonthYear === targetInvoiceMonthYear
      )
    : [];

  const invoiceTotal = activeCardTransactions.reduce((sum, t) => sum + t.amount, 0);
  const isPaid = activeCardTransactions.length > 0 && activeCardTransactions.every((t) => t.isPaid);

  const totalUnpaidForCard = activeCard
    ? transactions
        .filter((t) => t.paymentMethodId === activeCard.id && t.type === 'expense' && !t.isPaid)
        .reduce((sum, t) => sum + t.amount, 0)
    : 0;

  const cardLimit = activeCard?.creditCard?.totalLimit || 0;
  const availableLimit = Math.max(0, cardLimit - totalUnpaidForCard);

  const handlePayInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCard || !paySourceAccountId) return;

    const success = payCreditCardInvoice(activeCard.id, targetInvoiceMonthYear, paySourceAccountId);
    if (success) {
      setIsPayModalOpen(false);
    }
  };

  const handleAddCardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardName || !lastFourDigits) return;

    addPaymentMethod({
      name: cardName,
      type: 'credit',
      icon: 'CreditCard',
      color: cardColor,
      isArchived: false,
      order: paymentMethods.length + 1,
      creditCard: {
        bankName,
        flag,
        lastFourDigits: lastFourDigits.slice(0, 4),
        color: cardColor,
        totalLimit: parseFloat(totalLimit) || 1000,
        closingDay: Number(closingDay),
        dueDay: Number(dueDay),
        cardType: 'credit',
      },
    });

    setIsAddCardModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-28 pt-2 px-4 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-zinc-100">Cartões de Crédito & Faturas</h2>
          <p className="text-xs text-zinc-400">Gerencie limites, vencimentos e parcelamentos</p>
        </div>

        <button
          onClick={() => setIsAddCardModalOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-purple-600/20"
        >
          <Plus size={16} />
          <span>Novo Cartão</span>
        </button>
      </div>

      <div className="p-3 bg-zinc-900/60 border border-zinc-800 rounded-2xl flex items-center gap-2.5 text-xs text-zinc-400">
        <ShieldCheck size={18} className="text-emerald-400 shrink-0" />
        <span>
          <strong>Segurança garantida:</strong> O Venoy jamais solicita senhas, CVV ou números de cartão.
        </span>
      </div>

      <div className="flex items-center gap-4 overflow-x-auto max-w-full touch-pan-x pb-2 scrollbar-none">
        {creditCards.map((card) => {
          const isSelected = card.id === selectedCardId;
          const meta = card.creditCard;

          return (
            <div
              key={card.id}
              onClick={() => setSelectedCardId(card.id)}
              style={{
                background: `linear-gradient(135deg, ${meta?.color || '#820AD1'} 0%, #18181B 100%)`,
              }}
              className={`w-72 sm:w-80 h-44 rounded-3xl p-5 shrink-0 cursor-pointer shadow-xl relative overflow-hidden transition-all duration-300 border ${
                isSelected ? 'ring-2 ring-purple-400 scale-[1.02]' : 'opacity-80 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs uppercase font-extrabold tracking-widest text-zinc-200">
                  {meta?.bankName || 'Cartão'}
                </span>
                <span className="text-xs uppercase font-bold text-white bg-black/40 px-2 py-0.5 rounded-full backdrop-blur-sm">
                  {meta?.flag || 'Mastercard'}
                </span>
              </div>

              <div className="my-3 w-10 h-7 rounded-md bg-amber-400/80 border border-amber-300/40 flex items-center justify-center">
                <div className="w-6 h-4 border border-amber-600/60 rounded-sm"></div>
              </div>

              <p className="font-mono text-sm tracking-widest text-zinc-200">
                •••• •••• •••• {meta?.lastFourDigits || '8842'}
              </p>

              <div className="mt-4 flex items-end justify-between text-zinc-100">
                <div>
                  <span className="text-[10px] uppercase font-semibold text-zinc-300 block">
                    {card.name}
                  </span>
                  <span className="text-xs font-mono font-bold text-white">
                    Fecha dia {meta?.closingDay} • Vence dia {meta?.dueDay}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-semibold text-zinc-300 block">
                    Limite Total
                  </span>
                  <span className="text-xs font-mono font-bold text-emerald-300">
                    {formatCurrency(meta?.totalLimit || 0)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {activeCard && activeCard.creditCard && (
        <div className="bg-zinc-900/90 border border-zinc-800 rounded-3xl p-5 shadow-xl space-y-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-zinc-400">Limite Utilizado vs Disponível</span>
              <span className="text-zinc-200 font-mono font-bold">
                {formatCurrency(totalUnpaidForCard)} / {formatCurrency(cardLimit)}
              </span>
            </div>
            <div className="h-3 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800 flex">
              <div
                style={{ width: `${Math.min(100, (totalUnpaidForCard / cardLimit) * 100)}%` }}
                className="bg-purple-500 h-full rounded-full transition-all duration-500"
              />
            </div>
            <div className="flex justify-between text-[11px] text-zinc-400">
              <span>Disponível: <strong className="text-emerald-400">{formatCurrency(availableLimit)}</strong></span>
              <span>Usado: <strong className="text-purple-400">{((totalUnpaidForCard / cardLimit) * 100).toFixed(0)}%</strong></span>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedTab('current')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedTab === 'current'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Fatura Atual ({formatMonthYearPT(currentMonthYear)})
              </button>
              <button
                onClick={() => setSelectedTab('next')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedTab === 'next'
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Próxima Fatura ({formatMonthYearPT(getNextMonthYear(currentMonthYear))})
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-950/30 to-zinc-950 p-4 rounded-2xl border border-purple-900/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs uppercase font-bold text-purple-300">
                Valor Total da Fatura
              </span>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-2xl font-black text-white">{formatCurrency(invoiceTotal)}</span>
                {isPaid ? (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 size={12} /> Fatura Paga
                  </span>
                ) : (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30">
                    Fatura Aberta
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 mt-1">
                Vencimento em:{' '}
                <strong className="text-zinc-200">
                  {getInvoiceDates(targetInvoiceMonthYear, activeCard.creditCard.closingDay, activeCard.creditCard.dueDay).dueDate}
                </strong>
              </p>
            </div>

            {!isPaid && invoiceTotal > 0 && (
              <button
                onClick={() => setIsPayModalOpen(true)}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
              >
                <CheckCircle2 size={16} />
                Pagar Fatura
              </button>
            )}
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase text-zinc-400 tracking-wider">
              Lançamentos nesta fatura ({activeCardTransactions.length})
            </h4>

            {activeCardTransactions.length === 0 ? (
              <p className="text-xs text-zinc-500 py-4 text-center">Nenhum lançamento nesta fatura ainda.</p>
            ) : (
              <div className="divide-y divide-zinc-800/80">
                {activeCardTransactions.map((tx) => (
                  <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <h5 className="text-sm font-bold text-zinc-200">{tx.description}</h5>
                      <p className="text-[11px] text-zinc-400 font-mono">
                        {new Date(tx.date).toLocaleDateString('pt-BR')}
                        {tx.installments && (
                          <span className="ml-2 font-bold text-purple-400">
                            Parcela {tx.installments.current} de {tx.installments.total}
                          </span>
                        )}
                      </p>
                    </div>
                    <span className="text-sm font-black text-purple-300 font-mono">
                      {formatCurrency(tx.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-md space-y-4 shadow-2xl animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <CheckCircle2 className="text-emerald-400" size={18} />
                Baixar Fatura de Cartão
              </h3>
              <button
                onClick={() => setIsPayModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-zinc-400">
              Selecione a conta bancária para debitar o pagamento da fatura no valor de{' '}
              <strong className="text-emerald-400 text-sm font-black">{formatCurrency(invoiceTotal)}</strong>:
            </p>

            <form onSubmit={handlePayInvoice} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-400 uppercase">Conta Origem</label>
                <select
                  value={paySourceAccountId}
                  onChange={(e) => setPaySourceAccountId(e.target.value)}
                  required
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500"
                >
                  <option value="">Selecione a conta para pagamento...</option>
                  {bankAccounts.map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {acc.name} (Saldo disponível: {formatCurrency(acc.accountBalance || 0)})
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={!paySourceAccountId}
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all disabled:opacity-50"
              >
                Confirmar Pagamento da Fatura
              </button>
            </form>
          </div>
        </div>
      )}

      {isAddCardModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-5 w-full max-w-lg space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <CreditCard className="text-purple-400" size={18} />
                Cadastrar Novo Cartão de Crédito
              </h3>
              <button
                onClick={() => setIsAddCardModalOpen(false)}
                className="text-zinc-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddCardSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Nome de Identificação</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Nubank Violeta"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Banco Emissor</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Nubank, Itaú, C6"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">Bandeira</label>
                  <select
                    value={flag}
                    onChange={(e) => setFlag(e.target.value as any)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 focus:outline-none"
                  >
                    <option value="mastercard">Mastercard</option>
                    <option value="visa">Visa</option>
                    <option value="elo">Elo</option>
                    <option value="amex">Amex</option>
                    <option value="hipercard">Hipercard</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-zinc-400">4 Últimos Dígitos</label>
                  <input
                    type="text"
                    maxLength={4}
                    required
                    placeholder="Ex: 8842"
                    value={lastFourDigits}
                    onChange={(e) => setLastFourDigits(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-400">Limite Total (R$)</label>
                  <input
                    type="number"
                    required
                    value={totalLimit}
                    onChange={(e) => setTotalLimit(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-400">Dia Fechamento</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    required
                    value={closingDay}
                    onChange={(e) => setClosingDay(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-zinc-400">Dia Vencimento</label>
                  <input
                    type="number"
                    min={1}
                    max={31}
                    required
                    value={dueDay}
                    onChange={(e) => setDueDay(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-100 font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400">Cor do Cartão</label>
                <div className="flex items-center gap-2">
                  {['#820AD1', '#EC6608', '#10B981', '#3B82F6', '#EF4444', '#F59E0B', '#18181B'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setCardColor(color)}
                      style={{ backgroundColor: color }}
                      className={`w-7 h-7 rounded-full border-2 transition-transform ${
                        cardColor === color ? 'scale-110 border-white' : 'border-transparent'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/20 transition-all"
              >
                Salvar Cartão
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
