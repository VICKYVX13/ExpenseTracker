import React, { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { MonthSelector } from '../components/MonthSelector';
import { ExpenseCalendar } from '../components/ExpenseCalendar';
import { DayDetailsSheet } from '../components/DayDetailsSheet';
import { TransactionModal } from '../components/TransactionModal';
import { Button } from '../components/ui/button';
import { Plus, Download, Filter } from 'lucide-react';
import { motion } from 'motion/react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

export default function CalendarPage() {
  const { getMonthTotal, getTransactionsByDate } = useExpense();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showDaySheet, setShowDaySheet] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [modalInitialDate, setModalInitialDate] = useState<Date | undefined>();

  const monthTotal = getMonthTotal(currentDate.getFullYear(), currentDate.getMonth());

  const handleDateClick = (date: Date) => {
    setSelectedDate(date);
    setShowDaySheet(true);
  };

  const handleAddTransaction = (date?: Date) => {
    setModalInitialDate(date);
    setShowTransactionModal(true);
  };

  // Prepare data for pie chart (selected day)
  const getPieChartData = () => {
    if (!selectedDate) return [];
    
    const transactions = getTransactionsByDate(selectedDate);
    const categoryTotals: Record<string, number> = {};
    
    transactions.forEach(t => {
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    return Object.entries(categoryTotals).map(([category, amount]) => ({
      name: category,
      value: amount
    }));
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#6366f1'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Expense Calendar
          </h1>
          <p className="text-gray-600 mt-1">Track your daily spending patterns</p>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            className="rounded-xl border-purple-200 hover:bg-purple-50"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button
            variant="outline"
            className="hidden sm:flex rounded-xl border-purple-200 hover:bg-purple-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Month Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl text-white"
        >
          <div className="text-sm opacity-90 mb-2">Total Income</div>
          <div className="text-3xl font-bold">₹{monthTotal.income.toLocaleString()}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 shadow-xl text-white"
        >
          <div className="text-sm opacity-90 mb-2">Total Expense</div>
          <div className="text-3xl font-bold">₹{monthTotal.expense.toLocaleString()}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`bg-gradient-to-br rounded-2xl p-6 shadow-xl text-white ${
            monthTotal.balance >= 0 
              ? 'from-blue-500 to-purple-600' 
              : 'from-orange-500 to-red-600'
          }`}
        >
          <div className="text-sm opacity-90 mb-2">Balance</div>
          <div className="text-3xl font-bold">
            {monthTotal.balance >= 0 ? '+' : ''}₹{monthTotal.balance.toLocaleString()}
          </div>
        </motion.div>
      </div>

      {/* Month Selector */}
      <MonthSelector currentDate={currentDate} onMonthChange={setCurrentDate} />

      {/* Desktop Layout: Calendar + Side Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <ExpenseCalendar
            currentDate={currentDate}
            onDateClick={handleDateClick}
            onDaySelect={(date) => setSelectedDate(date)}
          />
        </div>

        {/* Desktop Side Panel */}
        <div className="hidden lg:block">
          <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100 sticky top-6">
            <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              {selectedDate ? 'Day Details' : 'Select a Date'}
            </h3>
            
            {selectedDate ? (
              <div className="space-y-4">
                {/* Selected Date Info */}
                <div className="text-sm text-gray-600">
                  {selectedDate.toLocaleDateString('en-US', { 
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </div>

                {/* Day Totals */}
                <div className="space-y-2">
                  {(() => {
                    const transactions = getTransactionsByDate(selectedDate);
                    const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
                    const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
                    
                    return (
                      <>
                        {income > 0 && (
                          <div className="flex justify-between items-center p-3 rounded-xl bg-green-50 border border-green-200">
                            <span className="text-sm text-green-600">Income</span>
                            <span className="font-semibold text-green-700">₹{income.toLocaleString()}</span>
                          </div>
                        )}
                        {expense > 0 && (
                          <div className="flex justify-between items-center p-3 rounded-xl bg-red-50 border border-red-200">
                            <span className="text-sm text-red-600">Expense</span>
                            <span className="font-semibold text-red-700">₹{expense.toLocaleString()}</span>
                          </div>
                        )}
                        <div className="text-sm text-gray-500 text-center pt-2">
                          {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                        </div>
                      </>
                    );
                  })()}
                </div>

                {/* Category Breakdown - Pie Chart */}
                {getPieChartData().length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold mb-3 text-gray-700">Expense Breakdown</h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={getPieChartData()}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {getPieChartData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}

                {/* Add Transaction Button */}
                <Button
                  onClick={() => handleAddTransaction(selectedDate)}
                  className="w-full py-6 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
                >
                  <Plus className="h-5 w-5 mr-2" />
                  Add Transaction
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                Click on any date to view details
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Action Button - Mobile */}
      <Button
        onClick={() => handleAddTransaction()}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-2xl z-40"
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Mobile Day Details Sheet */}
      <DayDetailsSheet
        open={showDaySheet}
        onClose={() => setShowDaySheet(false)}
        selectedDate={selectedDate}
        onAddTransaction={() => handleAddTransaction(selectedDate || undefined)}
      />

      {/* Transaction Modal */}
      <TransactionModal
        open={showTransactionModal}
        onClose={() => {
          setShowTransactionModal(false);
          setModalInitialDate(undefined);
        }}
        initialDate={modalInitialDate}
      />
    </div>
  );
}
