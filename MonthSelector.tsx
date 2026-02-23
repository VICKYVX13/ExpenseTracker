import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';

interface MonthSelectorProps {
  currentDate: Date;
  onMonthChange: (date: Date) => void;
}

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export function MonthSelector({ currentDate, onMonthChange }: MonthSelectorProps) {
  const handlePrevMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() - 1);
    onMonthChange(newDate);
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + 1);
    onMonthChange(newDate);
  };

  return (
    <div className="flex items-center justify-between bg-white/80 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-lg border border-purple-100">
      <Button
        onClick={handlePrevMonth}
        variant="ghost"
        size="icon"
        className="rounded-xl hover:bg-purple-100"
      >
        <ChevronLeft className="h-5 w-5" />
      </Button>

      <div className="text-center">
        <div className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          {months[currentDate.getMonth()]} {currentDate.getFullYear()}
        </div>
      </div>

      <Button
        onClick={handleNextMonth}
        variant="ghost"
        size="icon"
        className="rounded-xl hover:bg-purple-100"
      >
        <ChevronRight className="h-5 w-5" />
      </Button>
    </div>
  );
}
