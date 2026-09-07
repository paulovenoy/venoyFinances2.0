export type TransactionType = 'expense' | 'income' | 'transfer';

export type PaymentMethodType = 
  | 'pix' 
  | 'cash' 
  | 'debit' 
  | 'credit' 
  | 'bank_account' 
  | 'meal_voucher' 
  | 'wallet' 
  | 'custom';

export type CardFlag = 'visa' | 'mastercard' | 'elo' | 'amex' | 'hipercard' | 'other';

export interface CreditCardDetails {
  bankName: string;
  flag: CardFlag;
  lastFourDigits: string;
  color: string;
  totalLimit: number;
  closingDay: number; // 1 - 31
  dueDay: number; // 1 - 31
  cardType: 'credit' | 'debit' | 'both';
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentMethodType;
  icon: string;
  color: string;
  isArchived: boolean;
  order: number;
  accountBalance?: number; // Balance for bank accounts, cash, digital wallets
  creditCard?: CreditCardDetails;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  subcategories: string[];
  isCustom?: boolean;
  type: 'expense' | 'income' | 'both';
}

export interface InstallmentInfo {
  current: number;
  total: number;
  parentTransactionId?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  categoryId: string;
  subcategory?: string;
  paymentMethodId: string; // Links to PaymentMethod id
  targetAccountId?: string; // For transfers
  date: string; // ISO string (YYYY-MM-DDTHH:mm)
  notes?: string;
  receiptUrl?: string; // Base64 image or URL
  isRecurring?: boolean;
  recurringFrequency?: 'weekly' | 'monthly' | 'annual';
  installments?: InstallmentInfo;
  invoiceMonthYear?: string; // e.g. "2026-09" for credit card invoices
  isPaid?: boolean;
}

export interface CategoryBudget {
  categoryId: string;
  monthlyLimit: number;
}

export interface FixedBill {
  id: string;
  name: string;
  amount: number;
  dueDateDay: number;
  categoryId: string;
  paymentMethodId: string;
  isAutoPaid: boolean;
}

export interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  color: string;
  icon: string;
  deposits?: { id: string; amount: number; date: string }[];
}

export interface Invoice {
  cardId: string;
  monthYear: string; // "2026-09"
  closingDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  status: 'open' | 'closed' | 'paid' | 'overdue';
  totalAmount: number;
  paidAmount: number;
  paidDate?: string;
  paidFromAccountId?: string;
  transactions: Transaction[];
}

export interface AppSettings {
  theme: 'dark' | 'light' | 'system';
  isPasscodeProtected: boolean;
  passcode: string;
  isBiometricEnabled: boolean;
  overallMonthlyBudget: number;
  expectedMonthlyIncome: number;
}

export interface FilterOptions {
  searchQuery: string;
  startDate: string;
  endDate: string;
  categoryId: string;
  paymentMethodId: string;
  transactionType: 'all' | TransactionType;
  minAmount?: number;
  maxAmount?: number;
}
