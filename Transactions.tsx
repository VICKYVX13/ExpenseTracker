import React, { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { TransactionModal } from '../components/TransactionModal';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Plus, Search, Trash2, TrendingUp, TrendingDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { toast } from 'sonner';

export default function TransactionsPage() {
  const { transactions, deleteTransaction } = useExpense();
  const [showModal, setShowModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense'>('all');
  const [filterCategory, setFilterCategory] = useState('all');

  // Filter and sort transactions
  const filteredTransactions = [...transactions]
    .filter(t => {
      if (filterType !== 'all' && t.type !== filterType) return false;
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      if (searchQuery && !t.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      if (a.date.getTime() !== b.date.getTime()) {
        return b.date.getTime() - a.date.getTime();
      }
      return b.time.localeCompare(a.time);
    });

  // Group by date
  const groupedTransactions = filteredTransactions.reduce((groups, transaction) => {
    const dateKey = transaction.date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(transaction);
    return groups;
  }, {} as Record<string, typeof transactions>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Transactions
          </h1>
          <p className="text-gray-600 mt-1">Manage all your transactions</p>
        </div>
        
        <Button
          onClick={() => setShowModal(true)}
          className="rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search transactions..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 rounded-xl border-purple-200"
            />
          </div>

          {/* Type Filter */}
          <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
            <SelectTrigger className="rounded-xl border-purple-200">
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="income">Income</SelectItem>
              <SelectItem value="expense">Expense</SelectItem>
            </SelectContent>
          </Select>

          {/* Category Filter */}
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="rounded-xl border-purple-200">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="food">🍔 Food</SelectItem>
              <SelectItem value="transport">🚗 Transport</SelectItem>
              <SelectItem value="shopping">🛍️ Shopping</SelectItem>
              <SelectItem value="entertainment">🎬 Entertainment</SelectItem>
              <SelectItem value="bills">📄 Bills</SelectItem>
              <SelectItem value="health">💊 Health</SelectItem>
              <SelectItem value="salary">💰 Salary</SelectItem>
              <SelectItem value="freelance">💼 Freelance</SelectItem>
              <SelectItem value="investment">📈 Investment</SelectItem>
              <SelectItem value="other">📦 Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Results Count */}
        <div className="mt-4 text-sm text-gray-600">
          Showing {filteredTransactions.length} of {transactions.length} transactions
        </div>
      </div>

      {/* Transactions List */}
      <div className="space-y-6">
        {Object.keys(groupedTransactions).length === 0 ? (
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-12 shadow-xl border border-purple-100 text-center">
            <div className="text-gray-400 text-lg">No transactions found</div>
            <p className="text-gray-500 text-sm mt-2">Try adjusting your filters or add a new transaction</p>
          </div>
        ) : (
          Object.entries(groupedTransactions).map(([date, dateTransactions]) => (
            <div key={date} className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-700">{date}</h3>
                <div className="text-sm text-gray-500">
                  {dateTransactions.length} transaction{dateTransactions.length !== 1 ? 's' : ''}
                </div>
              </div>

              <AnimatePresence>
                <div className="space-y-3">
                  {dateTransactions.map((transaction, index) => (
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
                          {transaction.type === 'income' ? (
                            <TrendingUp className="h-5 w-5 text-white" />
                          ) : (
                            <TrendingDown className="h-5 w-5 text-white" />
                          )}
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-900 truncate">
                            {transaction.description}
                          </div>
                          <div className="text-sm text-gray-500">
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
                  ))}
                </div>
              </AnimatePresence>
            </div>
          ))
        )}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        open={showModal}
        onClose={() => setShowModal(false)}
      />
    </div>
  );
}