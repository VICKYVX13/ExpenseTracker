import React, { useState } from 'react';
import { useExpense, type CategoryType, type TransactionType } from '../context/ExpenseContext';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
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

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  initialDate?: Date;
}

const categoryIcons: Record<CategoryType, React.ElementType> = {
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

export function TransactionModal({ open, onClose, initialDate }: TransactionModalProps) {
  const { addTransaction } = useExpense();
  const [formData, setFormData] = useState({
    type: 'expense' as TransactionType,
    category: 'food' as CategoryType,
    amount: '',
    description: '',
    date: initialDate ? initialDate.toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5)
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const dateObj = new Date(formData.date);
    
    addTransaction({
      date: dateObj,
      amount: parseFloat(formData.amount),
      type: formData.type,
      category: formData.category,
      description: formData.description,
      time: formData.time
    });

    toast.success('Transaction added successfully!', {
      description: `₹${parseFloat(formData.amount).toLocaleString()} ${formData.type}`
    });

    // Reset form
    setFormData({
      type: 'expense',
      category: 'food',
      amount: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toTimeString().slice(0, 5)
    });

    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px] bg-white/95 backdrop-blur-xl border-purple-100">
        <DialogHeader>
          <DialogTitle className="text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Add Transaction
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Type Selection */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'expense', category: 'food' })}
              className={`flex-1 py-3 px-4 rounded-xl transition-all ${
                formData.type === 'expense'
                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, type: 'income', category: 'salary' })}
              className={`flex-1 py-3 px-4 rounded-xl transition-all ${
                formData.type === 'income'
                  ? 'bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Income
            </button>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value as CategoryType })}>
              <SelectTrigger className="rounded-xl border-purple-200">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {formData.type === 'expense' ? (
                  <>
                    <SelectItem value="food">🍔 Food</SelectItem>
                    <SelectItem value="transport">🚗 Transport</SelectItem>
                    <SelectItem value="shopping">🛍️ Shopping</SelectItem>
                    <SelectItem value="entertainment">🎬 Entertainment</SelectItem>
                    <SelectItem value="bills">📄 Bills</SelectItem>
                    <SelectItem value="health">💊 Health</SelectItem>
                    <SelectItem value="other">📦 Other</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="salary">💰 Salary</SelectItem>
                    <SelectItem value="freelance">💼 Freelance</SelectItem>
                    <SelectItem value="investment">📈 Investment</SelectItem>
                    <SelectItem value="other">📦 Other</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Amount */}
          <div className="space-y-2">
            <Label>Amount (₹)</Label>
            <Input
              type="number"
              step="0.01"
              required
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              className="rounded-xl border-purple-200"
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label>Description</Label>
            <Input
              type="text"
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Enter description"
              className="rounded-xl border-purple-200"
            />
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="rounded-xl border-purple-200"
              />
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Input
                type="time"
                required
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                className="rounded-xl border-purple-200"
              />
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            className="w-full py-6 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 shadow-lg"
          >
            Add Transaction
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}