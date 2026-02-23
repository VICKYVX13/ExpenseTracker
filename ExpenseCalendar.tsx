import React, { useState } from 'react';
import { useExpense, type Transaction } from '../context/ExpenseContext';
import { motion, AnimatePresence } from 'motion/react';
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
  MoreHorizontal,
  ChevronRight
} from 'lucide-react';

interface ExpenseCalendarProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onDaySelect?: (date: Date) => void;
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

export function ExpenseCalendar({ currentDate, onDateClick, onDaySelect }: ExpenseCalendarProps) {
  const { getTransactionsByDate, getDayTotal } = useExpense();
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Get first day of month and number of days
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const today = new Date();
  const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

  // Generate calendar grid
  const calendarDays = [];
  
  // Empty cells before first day
  for (let i = 0; i < firstDay; i++) {
    calendarDays.push(null);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const getDayColor = (day: number) => {
    const date = new Date(year, month, day);
    const dayTotal = getDayTotal(date);
    
    if (dayTotal.income > 0 && dayTotal.expense > 0) {
      return 'mixed'; // Orange - both income and expense
    } else if (dayTotal.income > 0) {
      return 'income'; // Green - income only
    } else if (dayTotal.expense > 0) {
      return 'expense'; // Red - expense only
    }
    return 'none';
  };

  const getDayColorClasses = (color: string, isHovered: boolean) => {
    switch (color) {
      case 'income':
        return isHovered 
          ? 'border-green-400 bg-gradient-to-br from-green-50 to-emerald-100 shadow-lg shadow-green-200/50' 
          : 'border-green-300 bg-gradient-to-br from-green-50 to-emerald-50';
      case 'expense':
        return isHovered 
          ? 'border-red-400 bg-gradient-to-br from-red-50 to-pink-100 shadow-lg shadow-red-200/50' 
          : 'border-red-300 bg-gradient-to-br from-red-50 to-pink-50';
      case 'mixed':
        return isHovered 
          ? 'border-orange-400 bg-gradient-to-br from-orange-50 to-amber-100 shadow-lg shadow-orange-200/50' 
          : 'border-orange-300 bg-gradient-to-br from-orange-50 to-amber-50';
      default:
        return isHovered 
          ? 'border-purple-200 bg-white shadow-lg' 
          : 'border-gray-200 bg-white/50';
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(1)}k`;
    }
    return `₹${amount}`;
  };

  return (
    <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-4 sm:p-6 shadow-xl border border-purple-100">
      {/* Weekday Headers */}
      <div className="grid grid-cols-7 gap-2 mb-4">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div key={day} className="text-center text-sm font-semibold text-gray-600 py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {calendarDays.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="aspect-square" />;
          }

          const date = new Date(year, month, day);
          const isToday = isCurrentMonth && day === today.getDate();
          const dayTotal = getDayTotal(date);
          const totalAmount = Math.abs(dayTotal.total);
          const color = getDayColor(day);
          const isHovered = hoveredDate === day;
          const transactions = getTransactionsByDate(date);

          return (
            <motion.button
              key={day}
              onClick={() => {
                onDateClick(date);
                onDaySelect?.(date);
              }}
              onMouseEnter={() => setHoveredDate(day)}
              onMouseLeave={() => setHoveredDate(null)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                relative aspect-square rounded-xl border-2 p-2 transition-all duration-200
                ${getDayColorClasses(color, isHovered)}
                ${isToday ? 'ring-2 ring-purple-500 ring-offset-2' : ''}
              `}
            >
              <div className="flex flex-col h-full justify-between">
                {/* Date Number */}
                <div className={`text-sm sm:text-base font-semibold ${
                  isToday ? 'text-purple-600' : 'text-gray-700'
                }`}>
                  {day}
                </div>

                {/* Transaction Indicator */}
                {totalAmount > 0 && (
                  <div className="space-y-1">
                    {/* Colored Dot */}
                    <div className="flex justify-center">
                      <div className={`w-2 h-2 rounded-full ${
                        color === 'income' ? 'bg-green-500' :
                        color === 'expense' ? 'bg-red-500' :
                        'bg-orange-500'
                      }`} />
                    </div>
                    
                    {/* Amount */}
                    <div className={`text-xs font-semibold ${
                      color === 'income' ? 'text-green-700' :
                      color === 'expense' ? 'text-red-700' :
                      'text-orange-700'
                    }`}>
                      {formatCurrency(totalAmount)}
                    </div>
                  </div>
                )}
              </div>

              {/* Hover Tooltip - Desktop Only */}
              {isHovered && transactions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="hidden lg:block absolute z-50 left-full ml-2 top-0 w-64 bg-white rounded-xl shadow-2xl border border-purple-200 p-3"
                >
                  <div className="text-xs font-semibold text-gray-700 mb-2">
                    {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div className="space-y-1">
                    {dayTotal.income > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-green-600">Income:</span>
                        <span className="font-semibold text-green-700">₹{dayTotal.income.toLocaleString()}</span>
                      </div>
                    )}
                    {dayTotal.expense > 0 && (
                      <div className="flex justify-between text-xs">
                        <span className="text-red-600">Expense:</span>
                        <span className="font-semibold text-red-700">₹{dayTotal.expense.toLocaleString()}</span>
                      </div>
                    )}
                  </div>
                  <div className="mt-2 pt-2 border-t border-gray-200 text-xs text-gray-500">
                    {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                  </div>
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
