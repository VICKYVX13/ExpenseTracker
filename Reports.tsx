import React, { useState } from 'react';
import { useExpense } from '../context/ExpenseContext';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { TrendingUp, Download } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function ReportsPage() {
  const { transactions } = useExpense();
  const [selectedMonth] = useState(new Date());

  // Category breakdown for expenses
  const getCategoryBreakdown = () => {
    const categoryTotals: Record<string, number> = {};
    
    transactions.forEach(t => {
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({
        name: category.charAt(0).toUpperCase() + category.slice(1),
        value: amount
      }))
      .sort((a, b) => b.value - a.value);
  };

  // Income vs Expense comparison
  const getIncomeExpenseData = () => {
    const monthlyData: Record<string, { income: number; expense: number }> = {};
    
    transactions.forEach(t => {
      const monthKey = `${t.date.getFullYear()}-${t.date.getMonth() + 1}`;
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = { income: 0, expense: 0 };
      }
      
      if (t.type === 'income') {
        monthlyData[monthKey].income += t.amount;
      } else {
        monthlyData[monthKey].expense += t.amount;
      }
    });

    return Object.entries(monthlyData)
      .map(([month, data]) => ({
        month: new Date(month).toLocaleDateString('en-US', { month: 'short' }),
        ...data
      }));
  };

  // Top spending categories
  const getTopCategories = () => {
    return getCategoryBreakdown().slice(0, 5);
  };

  const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#ef4444', '#6366f1'];

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Reports & Analytics
          </h1>
          <p className="text-gray-600 mt-1">Insights into your spending habits</p>
        </div>
        
        <Button
          variant="outline"
          className="rounded-xl border-purple-200 hover:bg-purple-50"
        >
          <Download className="h-4 w-4 mr-2" />
          Export Report
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl p-6 shadow-xl text-white">
          <div className="text-sm opacity-90 mb-2">Total Income</div>
          <div className="text-3xl font-bold">₹{totalIncome.toLocaleString()}</div>
        </div>

        <div className="bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl p-6 shadow-xl text-white">
          <div className="text-sm opacity-90 mb-2">Total Expense</div>
          <div className="text-3xl font-bold">₹{totalExpense.toLocaleString()}</div>
        </div>

        <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-6 shadow-xl text-white">
          <div className="text-sm opacity-90 mb-2">Savings Rate</div>
          <div className="text-3xl font-bold">{savingsRate.toFixed(1)}%</div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense Category Breakdown */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
          <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Expense by Category
          </h3>
          {getCategoryBreakdown().length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getCategoryBreakdown()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {getCategoryBreakdown().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `₹${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No expense data available
            </div>
          )}
        </div>

        {/* Income vs Expense */}
        <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
          <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Income vs Expense
          </h3>
          {getIncomeExpenseData().length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={getIncomeExpenseData()}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" stroke="#6b7280" fontSize={12} />
                <YAxis stroke="#6b7280" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(255, 255, 255, 0.95)',
                    border: '1px solid #e5e7eb',
                    borderRadius: '12px'
                  }}
                  formatter={(value: number) => `₹${value.toLocaleString()}`}
                />
                <Bar dataKey="income" fill="#10b981" radius={[8, 8, 0, 0]} />
                <Bar dataKey="expense" fill="#ef4444" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[300px] flex items-center justify-center text-gray-400">
              No data available
            </div>
          )}
        </div>
      </div>

      {/* Top Spending Categories */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Top Spending Categories
        </h3>
        
        {getTopCategories().length > 0 ? (
          <div className="space-y-4">
            {getTopCategories().map((category, index) => {
              const percentage = (category.value / totalExpense) * 100;
              return (
                <div key={category.name} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: COLORS[index % COLORS.length] }}
                      />
                      <span className="font-medium text-gray-700">{category.name}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">{percentage.toFixed(1)}%</span>
                      <span className="font-semibold text-gray-900">₹{category.value.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all duration-500"
                      style={{
                        width: `${percentage}%`,
                        backgroundColor: COLORS[index % COLORS.length]
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            No spending data available
          </div>
        )}
      </div>

      {/* Insights */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Financial Insights
        </h3>
        
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-4 bg-purple-50 rounded-xl border border-purple-200">
            <TrendingUp className="h-5 w-5 text-purple-600 mt-0.5" />
            <div>
              <div className="font-medium text-gray-900">Savings Rate</div>
              <div className="text-sm text-gray-600">
                You're saving {savingsRate.toFixed(1)}% of your income. 
                {savingsRate >= 20 ? ' Great job!' : ' Try to aim for at least 20%.'}
              </div>
            </div>
          </div>

          {getTopCategories().length > 0 && (
            <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <div className="font-medium text-gray-900">Biggest Expense</div>
                <div className="text-sm text-gray-600">
                  Your largest spending category is {getTopCategories()[0].name.toLowerCase()} 
                  at ₹{getTopCategories()[0].value.toLocaleString()}.
                </div>
              </div>
            </div>
          )}

          <div className="flex items-start gap-3 p-4 bg-green-50 rounded-xl border border-green-200">
            <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <div className="font-medium text-gray-900">Total Transactions</div>
              <div className="text-sm text-gray-600">
                You've recorded {transactions.length} transactions. Keep tracking to get better insights!
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
