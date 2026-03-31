export type ExpenseSource = 'receipt' | 'voice' | 'manual' | 'upi';
export type ExpenseCategory = 'Food' | 'Travel' | 'Bills' | 'Shopping' | 'Others';

export interface User {
  id: string;
  username: string;
  password?: string;
}

export interface Expense {
  id: string;
  userId: string;
  merchant: string;
  amount: number;
  date: string;
  category: ExpenseCategory;
  source: ExpenseSource;
  items?: string[];
  transactionId?: string;
}
