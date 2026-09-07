import type {
  Transaction,
  PaymentMethod,
  Category,
  CategoryBudget,
  FinancialGoal,
  AppSettings,
} from '../types/finance';
import {
  INITIAL_CATEGORIES,
  INITIAL_PAYMENT_METHODS,
  INITIAL_TRANSACTIONS,
  INITIAL_BUDGETS,
  INITIAL_GOALS,
  INITIAL_SETTINGS,
} from './initialData';

const KEYS = {
  TRANSACTIONS: 'venoy_transactions_v2',
  PAYMENT_METHODS: 'venoy_payment_methods_v2',
  CATEGORIES: 'venoy_categories_v2',
  BUDGETS: 'venoy_budgets_v2',
  GOALS: 'venoy_goals_v2',
  SETTINGS: 'venoy_settings_v2',
};

export const StorageService = {
  getTransactions(): Transaction[] {
    const raw = localStorage.getItem(KEYS.TRANSACTIONS);
    if (!raw) return INITIAL_TRANSACTIONS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_TRANSACTIONS;
    }
  },

  saveTransactions(data: Transaction[]): void {
    localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(data));
  },

  getPaymentMethods(): PaymentMethod[] {
    const raw = localStorage.getItem(KEYS.PAYMENT_METHODS);
    if (!raw) return INITIAL_PAYMENT_METHODS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_PAYMENT_METHODS;
    }
  },

  savePaymentMethods(data: PaymentMethod[]): void {
    localStorage.setItem(KEYS.PAYMENT_METHODS, JSON.stringify(data));
  },

  getCategories(): Category[] {
    const raw = localStorage.getItem(KEYS.CATEGORIES);
    if (!raw) return INITIAL_CATEGORIES;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_CATEGORIES;
    }
  },

  saveCategories(data: Category[]): void {
    localStorage.setItem(KEYS.CATEGORIES, JSON.stringify(data));
  },

  getBudgets(): CategoryBudget[] {
    const raw = localStorage.getItem(KEYS.BUDGETS);
    if (!raw) return INITIAL_BUDGETS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_BUDGETS;
    }
  },

  saveBudgets(data: CategoryBudget[]): void {
    localStorage.setItem(KEYS.BUDGETS, JSON.stringify(data));
  },

  getGoals(): FinancialGoal[] {
    const raw = localStorage.getItem(KEYS.GOALS);
    if (!raw) return INITIAL_GOALS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_GOALS;
    }
  },

  saveGoals(data: FinancialGoal[]): void {
    localStorage.setItem(KEYS.GOALS, JSON.stringify(data));
  },

  getSettings(): AppSettings {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    if (!raw) return INITIAL_SETTINGS;
    try {
      return JSON.parse(raw);
    } catch {
      return INITIAL_SETTINGS;
    }
  },

  saveSettings(data: AppSettings): void {
    localStorage.setItem(KEYS.SETTINGS, JSON.stringify(data));
  },

  exportBackupJSON(): string {
    const backup = {
      transactions: this.getTransactions(),
      paymentMethods: this.getPaymentMethods(),
      categories: this.getCategories(),
      budgets: this.getBudgets(),
      goals: this.getGoals(),
      settings: this.getSettings(),
      exportedAt: new Date().toISOString(),
      version: '2.0.0',
    };
    return JSON.stringify(backup, null, 2);
  },

  importBackupJSON(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.transactions) this.saveTransactions(data.transactions);
      if (data.paymentMethods) this.savePaymentMethods(data.paymentMethods);
      if (data.categories) this.saveCategories(data.categories);
      if (data.budgets) this.saveBudgets(data.budgets);
      if (data.goals) this.saveGoals(data.goals);
      if (data.settings) this.saveSettings(data.settings);
      return true;
    } catch (e) {
      console.error('Failed to parse backup JSON:', e);
      return false;
    }
  },

  resetAllData(): void {
    localStorage.clear();
    window.location.reload();
  },
};
