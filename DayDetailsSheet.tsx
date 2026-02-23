import React from 'react';
import { useExpense, type Transaction } from '../context/ExpenseContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet';
import { Button } from './ui/button';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { 
  Utensils, 
  Car, 
  ShoppingBag, 
  Film, 
  Receipt, 
  Heart, 
  Wallet, 
  Briefcase, 
  TrendingUp, 
  MoreHorizontal 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DayDetailsSheetProps {
  open: boolean;
  onClose: () => void;
  selectedDate: Date | null;
  onAddTransaction: () => void;
}

const categoryIcons: Record<string, React.ElementType> = {
  food: Utensils,
  transport: Car,
  shopping: ShoppingBag,
  entertainment: Film,
  bills: Receipt,
  health: Heart,
  salary: Wallet,
  freelance: Briefcase,
  investment: TrendingUp,
  other: MoreHorizontal,
};

export function DayDetailsSheet({ open, onClose, selectedDate, onAddTransaction }: DayDetailsSheetProps) {
  const { getTransactionsByDate, getDayTotal, deleteTransaction } = useExpense();

  if (!selectedDate) return null;

  const transactions = getTransactionsByDate(selectedDate);
  const dayTotal = getDayTotal(selectedDate);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="bottom" className="h-[85vh] rounded-t-3xl bg-white/95 backdrop-blur-xl border-t-2 border-purple-100">
        <SheetHeader>
          <SheetTitle className="text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {formatDate(selectedDate)}
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6 overflow-y-auto h-[calc(85vh-120px)] pb-20">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-3">
            {dayTotal.income > 0 && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-xl p-4 border border-green-200">
                <div className="text-xs text-green-600 mb-1">Income</div>
                <div className="text-xl font-bold text-green-700">₹{dayTotal.income.toLocaleString()}</div>
              </div>
            )}
            {dayTotal.expense > 0 && (
              <div className="bg-gradient-to-br from-red-50 to-pink-100 rounded-xl p-4 border border-red-200">
                <div className="text-xs text-red-600 mb-1">Expense</div>
                <div className="text-xl font-bold text-red-700">₹{dayTotal.expense.toLocaleString()}</div>
              </div>
            )}
          </div>

          {/* Transactions List */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-700">Transactions</h3>
            
            {transactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-sm">No transactions on this day</div>
              </div>
            ) : (
              <AnimatePresence>
                {transactions.map((transaction, index) => {
                  const Icon = categoryIcons[transaction.category];
                  return (
                    <motion.div
                      key={transaction.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      transition={{ delay: index * 0.05 }}
                      className={`
                        flex items-center justify-between p-4 rounded-xl border-2
                        ${transaction.type === 'income' 
                          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
                          : 'bg-gradient-to-r from-red-50 to-pink-50 border-red-200'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`
                          p-3 rounded-xl
                          ${transaction.type === 'income' 
                            ? 'bg-gradient-to-br from-green-400 to-emerald-500' 
                            : 'bg-gradient-to-br from-red-400 to-pink-500'
                          }
                        `}>
                          <Icon className="h-5 w-5 text-white" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 truncate">
                            {transaction.description}
                          </div>
                          <div className="text-xs text-gray-500">
                            {transaction.time} • {transaction.category}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className={`
                          text-right font-bold
                          ${transaction.type === 'income' ? 'text-green-700' : 'text-red-700'}
                        `}>
                          {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toLocaleString()}
                        </div>
                        
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => {
                            deleteTransaction(transaction.id);
                            toast.success('Transaction deleted');
                          }}
                          className="h-8 w-8 text-red-500 hover:bg-red-100 rounded-lg"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>

        {/* Floating Add Button */}
        <div className="absolute bottom-6 left-0 right-0 px-6">
          <Button
            onClick={() => {
              onClose();
              onAddTransaction();
            }}
            className="w-full py-6 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-xl"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add Transaction
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}