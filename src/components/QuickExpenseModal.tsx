import React, { useState, useEffect } from 'react';
import { useFinance } from '../context/FinanceContext';
import { formatCentsToBRL, formatCurrency } from '../utils/currency';
import {
  X,
  Camera,
  Calendar,
  Check,
  ChevronDown,
  Trash2,
  Sparkles,
} from 'lucide-react';

export const QuickExpenseModal: React.FC = () => {
  const {
    isQuickEntryOpen,
    setIsQuickEntryOpen,
    categories,
    paymentMethods,
    addTransaction,
  } = useFinance();

  const [type, setType] = useState<'expense' | 'income' | 'transfer'>('expense');
  const [cents, setCents] = useState<number>(0);
  const [description, setDescription] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [paymentMethodId, setPaymentMethodId] = useState<string>('');
  const [targetAccountId, setTargetAccountId] = useState<string>('');
  const [dateTime, setDateTime] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [showNotesInput, setShowNotesInput] = useState<boolean>(false);
  const [receiptUrl, setReceiptUrl] = useState<string>('');
  const [installmentCount, setInstallmentCount] = useState<number>(1);
  const [isKeypadVisible, setIsKeypadVisible] = useState<boolean>(true);

  const presetSuggestions = [
    'Almoço',
    'Gasolina',
    'Mercado',
    'Uber',
    'Farmácia',
    'Academia',
    'Lanche',
    'Assinatura',
  ];

  useEffect(() => {
    if (isQuickEntryOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.touchAction = 'none';
      const now = new Date();
      const isoLocal = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setDateTime(isoLocal);

      const params = new URLSearchParams(window.location.search);
      const urlAmount = params.get('amount');
      const urlDesc = params.get('desc') || params.get('description');
      const urlCat = params.get('category');
      const urlPm = params.get('pm');

      if (urlAmount) {
        const val = parseFloat(urlAmount.replace(',', '.'));
        if (!isNaN(val)) setCents(Math.round(val * 100));
      } else {
        setCents(0);
      }

      setDescription(urlDesc || '');
      setShowNotesInput(false);
      setReceiptUrl('');
      setInstallmentCount(1);
      setType('expense');

      if (categories.length > 0) {
        const defaultCat = urlCat 
          ? categories.find((c) => c.id === urlCat || c.name.toLowerCase() === urlCat.toLowerCase()) || categories[0]
          : categories.find((c) => c.id === 'cat-alimentacao') || categories[0];
        setCategoryId(defaultCat.id);
      }
      if (paymentMethods.length > 0) {
        const defaultPm = urlPm
          ? paymentMethods.find((p) => p.id === urlPm || p.name.toLowerCase() === urlPm.toLowerCase()) || paymentMethods[0]
          : paymentMethods.find((p) => p.id === 'pm-pix') || paymentMethods[0];
        setPaymentMethodId(defaultPm.id);
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    }
    return () => {
      document.body.style.overflow = '';
      document.body.style.touchAction = '';
    };
  }, [isQuickEntryOpen, categories, paymentMethods]);

  if (!isQuickEntryOpen) return null;

  const currentPm = paymentMethods.find((p) => p.id === paymentMethodId);
  const isCreditCard = currentPm?.type === 'credit';

  const handleKeypadPress = (val: string) => {
    if (val === 'backspace') {
      setCents((prev) => Math.floor(prev / 10));
    } else if (val === 'clear') {
      setCents(0);
    } else {
      const num = parseInt(val, 10);
      if (!isNaN(num) && cents < 100000000) {
        setCents((prev) => prev * 10 + num);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = cents / 100;
    if (amount <= 0) {
      alert('Por favor, informe um valor maior que R$ 0,00');
      return;
    }

    const finalDescription = description.trim() || (type === 'expense' ? 'Gasto sem nome' : 'Receita');

    addTransaction(
      {
        type,
        amount,
        description: finalDescription,
        categoryId: categoryId || (categories[0]?.id || 'cat-outros'),
        paymentMethodId: paymentMethodId || (paymentMethods[0]?.id || 'pm-pix'),
        targetAccountId: type === 'transfer' ? targetAccountId : undefined,
        date: dateTime ? new Date(dateTime).toISOString() : new Date().toISOString(),
        notes: notes.trim() || undefined,
        receiptUrl: receiptUrl || undefined,
      },
      isCreditCard ? installmentCount : 1
    );

    setIsQuickEntryOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md transition-opacity touch-none overscroll-none overflow-hidden">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-t-[32px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] animate-slide-up pb-[max(12px,env(safe-area-inset-bottom))]">
        {/* iOS Drag Handle */}
        <div className="w-12 h-1.5 bg-zinc-700/80 rounded-full mx-auto my-2 shrink-0 sm:hidden"></div>
        <div className="px-5 py-3 border-b border-zinc-800/80 flex items-center justify-between bg-zinc-950/60 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <h2 className="text-base font-bold text-zinc-100 flex items-center gap-1.5">
              Registro Rápido
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Atalhos iOS
              </span>
            </h2>
          </div>

          <button
            onClick={() => setIsQuickEntryOpen(false)}
            className="w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto overscroll-contain touch-pan-y p-5 space-y-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-950 rounded-xl border border-zinc-800/80">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'expense'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              💸 Gasto
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'income'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              💰 Receita
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`py-2 text-xs font-semibold rounded-lg transition-all ${
                type === 'transfer'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30 shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              🔄 Transferência
            </button>
          </div>

          <div className="bg-gradient-to-br from-zinc-950 to-zinc-900 border border-zinc-800 rounded-2xl p-4 text-center relative shadow-inner">
            <span className="text-xs uppercase font-bold text-zinc-500 tracking-wider">
              {type === 'expense'
                ? 'Quanto você gastou?'
                : type === 'income'
                ? 'Quanto você recebeu?'
                : 'Valor da Transferência'}
            </span>

            <div className="mt-1 flex items-center justify-center">
              <span
                className={`text-4xl sm:text-5xl font-black tracking-tight ${
                  type === 'expense'
                    ? cents > 0 ? 'text-rose-400' : 'text-zinc-500'
                    : type === 'income'
                    ? cents > 0 ? 'text-emerald-400' : 'text-zinc-500'
                    : cents > 0 ? 'text-sky-400' : 'text-zinc-500'
                }`}
              >
                {formatCentsToBRL(cents)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsKeypadVisible(!isKeypadVisible)}
              className="mt-2 text-xs text-emerald-400 hover:underline flex items-center justify-center gap-1 mx-auto"
            >
              {isKeypadVisible ? 'Ocultar Teclado' : 'Mostrar Teclado Numérico'}
              <ChevronDown size={14} className={`transform transition-transform ${isKeypadVisible ? 'rotate-180' : ''}`} />
            </button>

            {isKeypadVisible && (
              <div className="mt-3 grid grid-cols-3 gap-2 max-w-xs mx-auto">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'clear', '0', 'backspace'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleKeypadPress(key)}
                    className={`h-11 rounded-xl text-lg font-bold transition-all active:scale-95 flex items-center justify-center ${
                      key === 'clear'
                        ? 'bg-zinc-800 text-rose-400 hover:bg-zinc-700 text-xs font-bold uppercase'
                        : key === 'backspace'
                        ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                        : 'bg-zinc-800/80 text-zinc-100 hover:bg-zinc-700/80 border border-zinc-700/40'
                    }`}
                  >
                    {key === 'clear' ? 'Limpar' : key === 'backspace' ? '⌫' : key}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Descrição
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Almoço, Gasolina, Mercado, Netflix..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition-colors"
            />

            <div className="flex flex-wrap gap-1.5 pt-1">
              {presetSuggestions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setDescription(item)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-all ${
                    description === item
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 font-medium'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Categoria
              </label>
              <div className="relative">
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 appearance-none pr-9 cursor-pointer"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Forma de Pagamento
              </label>
              <div className="relative">
                <select
                  value={paymentMethodId}
                  onChange={(e) => setPaymentMethodId(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 appearance-none pr-9 cursor-pointer"
                >
                  {paymentMethods
                    .filter((pm) => !pm.isArchived)
                    .map((pm) => (
                      <option key={pm.id} value={pm.id}>
                        {pm.name} {pm.creditCard ? `(Final ${pm.creditCard.lastFourDigits})` : ''}
                      </option>
                    ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-zinc-500">
                  <ChevronDown size={16} />
                </div>
              </div>
            </div>
          </div>

          {type === 'transfer' && (
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Conta de Destino
              </label>
              <select
                value={targetAccountId}
                onChange={(e) => setTargetAccountId(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 focus:outline-none focus:border-sky-500"
              >
                <option value="">Selecione a conta destino...</option>
                {paymentMethods
                  .filter((pm) => pm.accountBalance !== undefined && pm.id !== paymentMethodId)
                  .map((pm) => (
                    <option key={pm.id} value={pm.id}>
                      {pm.name} (Saldo: {formatCurrency(pm.accountBalance || 0)})
                    </option>
                  ))}
              </select>
            </div>
          )}

          {isCreditCard && type === 'expense' && (
            <div className="bg-purple-950/20 border border-purple-800/40 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                  <Sparkles size={14} className="text-purple-400" />
                  Parcelamento no Cartão
                </span>
                <span className="text-xs text-purple-400 font-medium">
                  {currentPm?.name} (Fecha dia {currentPm?.creditCard?.closingDay})
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4, 6, 10, 12].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setInstallmentCount(num)}
                    className={`py-1.5 text-xs font-bold rounded-lg border transition-all ${
                      installmentCount === num
                        ? 'bg-purple-600 text-white border-purple-400 shadow-md'
                        : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-zinc-200'
                    }`}
                  >
                    {num === 1 ? 'À vista' : `${num}x`}
                  </button>
                ))}
              </div>
              {installmentCount > 1 && cents > 0 && (
                <p className="text-[11px] text-purple-300/80 text-center pt-1 font-mono">
                  {installmentCount} parcelas de {formatCurrency(cents / 100 / installmentCount)} / mês
                </p>
              )}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={13} className="text-emerald-400" />
              Data e Horário
            </label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          <div className="space-y-2 pt-1">
            {!showNotesInput ? (
              <button
                type="button"
                onClick={() => setShowNotesInput(true)}
                className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
              >
                + Adicionar Observação
              </button>
            ) : (
              <div className="space-y-1">
                <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Observação
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Escreva detalhes adicionais..."
                  rows={2}
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <div className="pt-1">
              {receiptUrl ? (
                <div className="relative rounded-xl overflow-hidden border border-zinc-700 bg-zinc-950 p-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <img src={receiptUrl} alt="Comprovante" className="w-12 h-12 object-cover rounded-lg" />
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Comprovante anexado</p>
                      <p className="text-[10px] text-emerald-400 font-mono">Pronto para salvar</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReceiptUrl('')}
                    className="p-2 text-rose-400 hover:bg-rose-500/20 rounded-lg transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ) : (
                <label className="cursor-pointer border border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-xl p-3 flex items-center justify-center gap-2 text-xs font-medium text-zinc-400 hover:text-emerald-400 bg-zinc-950/50 transition-colors">
                  <Camera size={16} />
                  <span>Anexar foto de comprovante</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={cents <= 0}
              className={`w-full py-4 rounded-2xl font-bold text-base shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${
                cents > 0
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-zinc-950 hover:from-emerald-400 hover:to-teal-400 shadow-emerald-500/20'
                  : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
              }`}
            >
              <Check size={20} className="stroke-[3]" />
              Salvar Gasto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
