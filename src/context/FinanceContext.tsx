import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  Transaction,
  PaymentMethod,
  Category,
  CategoryBudget,
  FinancialGoal,
  AppSettings,
} from '../types/finance';
import { StorageService } from '../services/storage';
import { getInvoiceMonthYear, getInstallmentInvoiceMonths } from '../utils/date';

interface ToastState {
  message: string;
  transactionId?: string;
  showUndo?: boolean;
}

interface FinanceContextType {
  transactions: Transaction[];
  paymentMethods: PaymentMethod[];
  categories: Category[];
  budgets: CategoryBudget[];
  goals: FinancialGoal[];
  settings: AppSettings;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isQuickEntryOpen: boolean;
  setIsQuickEntryOpen: (open: boolean) => void;
  isShortcutsModalOpen: boolean;
  setIsShortcutsModalOpen: (open: boolean) => void;
  isWidgetSimulatorOpen: boolean;
  setIsWidgetSimulatorOpen: (open: boolean) => void;
  isLocked: boolean;
  setIsLocked: (locked: boolean) => void;
  toast: ToastState | null;
  setToast: (toast: ToastState | null) => void;

  // Actions
  addTransaction: (newTx: Omit<Transaction, 'id'>, installmentCount?: number) => void;
  undoTransaction: (id: string) => void;
  updateTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: string) => void;

  addPaymentMethod: (pm: Omit<PaymentMethod, 'id'>) => void;
  updatePaymentMethod: (pm: PaymentMethod) => void;
  deletePaymentMethod: (id: string) => void;

  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (cat: Category) => void;
  deleteCategory: (id: string) => void;

  updateBudget: (categoryId: string, monthlyLimit: number) => void;

  addGoal: (goal: Omit<FinancialGoal, 'id'>) => void;
  depositToGoal: (goalId: string, amount: number) => void;

  updateSettings: (newSettings: Partial<AppSettings>) => void;
  payCreditCardInvoice: (cardId: string, invoiceMonthYear: string, sourceAccountId: string) => boolean;
  resetAllData: () => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>(() => StorageService.getTransactions());
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(() => StorageService.getPaymentMethods());
  const [categories, setCategories] = useState<Category[]>(() => StorageService.getCategories());
  const [budgets, setBudgets] = useState<CategoryBudget[]>(() => StorageService.getBudgets());
  const [goals, setGoals] = useState<FinancialGoal[]>(() => StorageService.getGoals());
  const [settings, setSettings] = useState<AppSettings>(() => StorageService.getSettings());

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isQuickEntryOpen, setIsQuickEntryOpen] = useState<boolean>(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState<boolean>(false);
  const [isWidgetSimulatorOpen, setIsWidgetSimulatorOpen] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Sync to storage
  useEffect(() => {
    StorageService.saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    StorageService.savePaymentMethods(paymentMethods);
  }, [paymentMethods]);

  useEffect(() => {
    StorageService.saveCategories(categories);
  }, [categories]);

  useEffect(() => {
    StorageService.saveBudgets(budgets);
  }, [budgets]);

  useEffect(() => {
    StorageService.saveGoals(goals);
  }, [goals]);

  useEffect(() => {
    StorageService.saveSettings(settings);
  }, [settings]);

  // Check URL deep link / action
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const hash = window.location.hash;
    if (params.get('action') === 'add-expense' || hash === '#add-expense' || hash === '#quick-add') {
      setIsQuickEntryOpen(true);
    }
  }, []);

  const addTransaction = (
    newTx: Omit<Transaction, 'id'>,
    installmentCount: number = 1
  ) => {
    const pm = paymentMethods.find((p) => p.id === newTx.paymentMethodId);
    const isCreditCard = pm?.type === 'credit' && pm.creditCard;

    const createdTxs: Transaction[] = [];
    const parentId = `tx-parent-${Date.now()}`;

    if (isCreditCard && installmentCount > 1 && newTx.type === 'expense') {
      const totalAmount = newTx.amount;
      const baseInstallmentAmount = Math.floor((totalAmount / installmentCount) * 100) / 100;
      const remainderCents = Math.round((totalAmount - baseInstallmentAmount * installmentCount) * 100);

      const closingDay = pm.creditCard!.closingDay;
      const firstMonthYear = getInvoiceMonthYear(newTx.date, closingDay);
      const months = getInstallmentInvoiceMonths(firstMonthYear, installmentCount);

      for (let i = 1; i <= installmentCount; i++) {
        const currentAmount = i === 1 ? baseInstallmentAmount + remainderCents / 100 : baseInstallmentAmount;

        const tx: Transaction = {
          ...newTx,
          id: `tx-${Date.now()}-${i}`,
          amount: currentAmount,
          description: `${newTx.description} (${i}/${installmentCount})`,
          invoiceMonthYear: months[i - 1],
          installments: {
            current: i,
            total: installmentCount,
            parentTransactionId: parentId,
          },
          isPaid: false,
        };
        createdTxs.push(tx);
      }
    } else {
      let invoiceMonthYear = undefined;
      if (isCreditCard && newTx.type === 'expense') {
        invoiceMonthYear = getInvoiceMonthYear(newTx.date, pm.creditCard!.closingDay);
      }

      const tx: Transaction = {
        ...newTx,
        id: `tx-${Date.now()}`,
        invoiceMonthYear,
        isPaid: newTx.type !== 'expense' || !isCreditCard,
      };
      createdTxs.push(tx);

      if (pm && pm.accountBalance !== undefined) {
        let delta = 0;
        if (newTx.type === 'expense') delta = -newTx.amount;
        if (newTx.type === 'income') delta = newTx.amount;
        if (newTx.type === 'transfer') delta = -newTx.amount;

        setPaymentMethods((prev) =>
          prev.map((p) =>
            p.id === pm.id
              ? { ...p, accountBalance: Math.max(0, (p.accountBalance || 0) + delta) }
              : p
          )
        );

        if (newTx.type === 'transfer' && newTx.targetAccountId) {
          setPaymentMethods((prev) =>
            prev.map((p) =>
              p.id === newTx.targetAccountId
                ? { ...p, accountBalance: (p.accountBalance || 0) + newTx.amount }
                : p
            )
          );
        }
      }
    }

    setTransactions((prev) => [...createdTxs, ...prev]);

    setToast({
      message: installmentCount > 1 
        ? `Gasto de ${installmentCount}x registrado!` 
        : `Lançamento salvo com sucesso!`,
      transactionId: createdTxs[0].id,
      showUndo: true,
    });
  };

  const undoTransaction = (id: string) => {
    const target = transactions.find((t) => t.id === id);
    if (!target) return;

    const parentId = target.installments?.parentTransactionId;
    let idsToRemove = [id];

    if (parentId) {
      idsToRemove = transactions
        .filter((t) => t.installments?.parentTransactionId === parentId)
        .map((t) => t.id);
    }

    const pm = paymentMethods.find((p) => p.id === target.paymentMethodId);
    if (pm && pm.accountBalance !== undefined) {
      let delta = 0;
      if (target.type === 'expense') delta = target.amount;
      if (target.type === 'income') delta = -target.amount;
      if (target.type === 'transfer') delta = target.amount;

      setPaymentMethods((prev) =>
        prev.map((p) =>
          p.id === pm.id ? { ...p, accountBalance: (p.accountBalance || 0) + delta } : p
        )
      );

      if (target.type === 'transfer' && target.targetAccountId) {
        setPaymentMethods((prev) =>
          prev.map((p) =>
            p.id === target.targetAccountId
              ? { ...p, accountBalance: Math.max(0, (p.accountBalance || 0) - target.amount) }
              : p
          )
        );
      }
    }

    setTransactions((prev) => prev.filter((t) => !idsToRemove.includes(t.id)));
    setToast({ message: 'Lançamento desfeito!', showUndo: false });
  };

  const updateTransaction = (updatedTx: Transaction) => {
    setTransactions((prev) => prev.map((t) => (t.id === updatedTx.id ? updatedTx : t)));
    setToast({ message: 'Lançamento atualizado!', showUndo: false });
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    setToast({ message: 'Lançamento excluído!', showUndo: false });
  };

  const addPaymentMethod = (pm: Omit<PaymentMethod, 'id'>) => {
    const newPm: PaymentMethod = {
      ...pm,
      id: `pm-${Date.now()}`,
    };
    setPaymentMethods((prev) => [...prev, newPm]);
    setToast({ message: 'Forma de pagamento cadastrada!', showUndo: false });
  };

  const updatePaymentMethod = (pm: PaymentMethod) => {
    setPaymentMethods((prev) => prev.map((p) => (p.id === pm.id ? pm : p)));
    setToast({ message: 'Forma de pagamento atualizada!', showUndo: false });
  };

  const deletePaymentMethod = (id: string) => {
    setPaymentMethods((prev) => prev.filter((p) => p.id !== id));
    setToast({ message: 'Forma de pagamento removida!', showUndo: false });
  };

  const addCategory = (cat: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...cat,
      id: `cat-${Date.now()}`,
      isCustom: true,
    };
    setCategories((prev) => [...prev, newCat]);
    setToast({ message: 'Categoria criada com sucesso!', showUndo: false });
  };

  const updateCategory = (cat: Category) => {
    setCategories((prev) => prev.map((c) => (c.id === cat.id ? cat : c)));
    setToast({ message: 'Categoria atualizada!', showUndo: false });
  };

  const deleteCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id));
    setToast({ message: 'Categoria removida!', showUndo: false });
  };

  const updateBudget = (categoryId: string, monthlyLimit: number) => {
    setBudgets((prev) => {
      const exists = prev.some((b) => b.categoryId === categoryId);
      if (exists) {
        return prev.map((b) => (b.categoryId === categoryId ? { categoryId, monthlyLimit } : b));
      }
      return [...prev, { categoryId, monthlyLimit }];
    });
    setToast({ message: 'Orçamento atualizado!', showUndo: false });
  };

  const addGoal = (goal: Omit<FinancialGoal, 'id'>) => {
    const newGoal: FinancialGoal = {
      ...goal,
      id: `goal-${Date.now()}`,
      deposits: [],
    };
    setGoals((prev) => [...prev, newGoal]);
    setToast({ message: 'Meta financeira criada!', showUndo: false });
  };

  const depositToGoal = (goalId: string, amount: number) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          const newCurrent = g.currentAmount + amount;
          const deposits = g.deposits || [];
          return {
            ...g,
            currentAmount: newCurrent,
            deposits: [...deposits, { id: `dep-${Date.now()}`, amount, date: new Date().toISOString() }],
          };
        }
        return g;
      })
    );
    setToast({ message: `Aporte de R$ ${amount.toFixed(2)} registrado na meta!`, showUndo: false });
  };

  const updateSettings = (newSettings: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
  };

  const payCreditCardInvoice = (cardId: string, invoiceMonthYear: string, sourceAccountId: string): boolean => {
    const pmCard = paymentMethods.find((p) => p.id === cardId);
    const pmSource = paymentMethods.find((p) => p.id === sourceAccountId);

    if (!pmCard || !pmSource) return false;

    const invoiceTxs = transactions.filter(
      (t) => t.paymentMethodId === cardId && t.invoiceMonthYear === invoiceMonthYear && !t.isPaid
    );

    const totalInvoiceAmount = invoiceTxs.reduce((sum, t) => sum + t.amount, 0);

    if (totalInvoiceAmount <= 0) return false;

    if (pmSource.accountBalance !== undefined) {
      setPaymentMethods((prev) =>
        prev.map((p) =>
          p.id === sourceAccountId
            ? { ...p, accountBalance: Math.max(0, (p.accountBalance || 0) - totalInvoiceAmount) }
            : p
        )
      );
    }

    setTransactions((prev) =>
      prev.map((t) =>
        t.paymentMethodId === cardId && t.invoiceMonthYear === invoiceMonthYear
          ? { ...t, isPaid: true }
          : t
      )
    );

    const paymentTx: Transaction = {
      id: `tx-pay-${Date.now()}`,
      type: 'expense',
      amount: totalInvoiceAmount,
      description: `Pagamento Fatura ${pmCard.name} (${invoiceMonthYear})`,
      categoryId: 'cat-contas',
      paymentMethodId: sourceAccountId,
      date: new Date().toISOString(),
      notes: `Baixa automática da fatura de ${invoiceMonthYear}`,
      isPaid: true,
    };

    setTransactions((prev) => [paymentTx, ...prev]);
    setToast({ message: `Fatura ${invoiceMonthYear} de ${pmCard.name} paga com sucesso!`, showUndo: false });
    return true;
  };

  const resetAllData = () => {
    StorageService.resetAllData();
    window.location.reload();
  };

  return (
    <FinanceContext.Provider
      value={{
        transactions,
        paymentMethods,
        categories,
        budgets,
        goals,
        settings,
        activeTab,
        setActiveTab,
        isQuickEntryOpen,
        setIsQuickEntryOpen,
        isShortcutsModalOpen,
        setIsShortcutsModalOpen,
        isWidgetSimulatorOpen,
        setIsWidgetSimulatorOpen,
        isLocked,
        setIsLocked,
        toast,
        setToast,
        addTransaction,
        undoTransaction,
        updateTransaction,
        deleteTransaction,
        addPaymentMethod,
        updatePaymentMethod,
        deletePaymentMethod,
        addCategory,
        updateCategory,
        deleteCategory,
        updateBudget,
        addGoal,
        depositToGoal,
        updateSettings,
        payCreditCardInvoice,
        resetAllData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
