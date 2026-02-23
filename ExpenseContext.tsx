import React, { createContext, useContext, useState, useEffect } from 'react';

export type TransactionType = 'income' | 'expense';
export type CategoryType = 'food' | 'transport' | 'shopping' | 'entertainment' | 'bills' | 'health' | 'salary' | 'freelance' | 'investment' | 'other';

export interface Transaction {
  id: string;
  date: Date;
  amount: number;
  type: TransactionType;
  category: CategoryType;
  description: string;
  time: string;
}

interface ExpenseContextType {
  transactions: Transaction[];
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionsByDate: (date: Date) => Transaction[];
  getMonthTotal: (year: number, month: number) => { income: number; expense: number; balance: number };
  getDayTotal: (date: Date) => { income: number; expense: number; total: number };
}

const ExpenseContext = createContext<ExpenseContextType | undefined>(undefined);

// Mock data generator
const generateMockTransactions = (): Transaction[] => {
  const transactions: Transaction[] = [];
  const categories: { type: TransactionType; category: CategoryType; desc: string }[] = [
    { type: 'expense', category: 'food', desc: 'Lunch at Restaurant' },
    { type: 'expense', category: 'transport', desc: 'Uber Ride' },
    { type: 'expense', category: 'shopping', desc: 'Clothing Store' },
    { type: 'expense', category: 'entertainment', desc: 'Movie Tickets' },
    { type: 'expense', category: 'bills', desc: 'Electricity Bill' },
    { type: 'expense', category: 'health', desc: 'Pharmacy' },
    { type: 'expense', category: 'food', desc: 'Grocery Shopping' },
    { type: 'expense', category: 'transport', desc: 'Fuel' },
    { type: 'income', category: 'salary', desc: 'Monthly Salary' },
    { type: 'income', category: 'freelance', desc: 'Freelance Project' },
    { type: 'income', category: 'investment', desc: 'Investment Returns' },
  ];

  // Generate transactions for the current month
  const now = new Date();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

  for (let day = 1; day <= daysInMonth; day++) {
    // Random number of transactions per day (0-4)
    const transactionsPerDay = Math.floor(Math.random() * 5);
    
    for (let i = 0; i < transactionsPerDay; i++) {
      const randomCat = categories[Math.floor(Math.random() * categories.length)];
      const hour = 8 + Math.floor(Math.random() * 12);
      const minute = Math.floor(Math.random() * 60);
      
      transactions.push({
        id: `${now.getFullYear()}-${now.getMonth() + 1}-${day}-${i}`,
        date: new Date(now.getFullYear(), now.getMonth(), day),
        amount: randomCat.type === 'income' 
          ? Math.floor(Math.random() * 50000) + 10000 
          : Math.floor(Math.random() * 5000) + 100,
        type: randomCat.type,
        category: randomCat.category,
        description: randomCat.desc,
        time: `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      });
    }
  }

  return transactions;
};

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const stored = localStorage.getItem('expense-transactions');
    if (stored) {
      const parsed = JSON.parse(stored);
      return parsed.map((t: any) => ({ ...t, date: new Date(t.date) }));
    }
    return generateMockTransactions();
  });

  useEffect(() => {
    localStorage.setItem('expense-transactions', JSON.stringify(transactions));
  }, [transactions]);

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction = {
      ...transaction,
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    };
    setTransactions([...transactions, newTransaction]);
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    setTransactions(transactions.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTransaction = (id: string) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const getTransactionsByDate = (date: Date) => {
    return transactions.filter(t => 
      t.date.getDate() === date.getDate() &&
      t.date.getMonth() === date.getMonth() &&
      t.date.getFullYear() === date.getFullYear()
    );
  };

  const getMonthTotal = (year: number, month: number) => {
    const monthTransactions = transactions.filter(t => 
      t.date.getFullYear() === year && t.date.getMonth() === month
    );
    
    const income = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expense, balance: income - expense };
  };

  const getDayTotal = (date: Date) => {
    const dayTransactions = getTransactionsByDate(date);
    
    const income = dayTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expense = dayTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return { income, expense, total: income - expense };
  };

  return (
    <ExpenseContext.Provider value={{
      transactions,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      getTransactionsByDate,
      getMonthTotal,
      getDayTotal
    }}>
      {children}
    </ExpenseContext.Provider>
  );
}

export function useExpense() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error('useExpense must be used within ExpenseProvider');
  }
  return context;
}
