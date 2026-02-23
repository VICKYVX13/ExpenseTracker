import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Switch } from '../components/ui/switch';
import { Bell, Trash2, Download, Upload, Moon, Sun } from 'lucide-react';
import { useExpense } from '../context/ExpenseContext';
import { toast } from 'sonner';

export default function SettingsPage() {
  const { transactions } = useExpense();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const handleExportData = () => {
    const dataStr = JSON.stringify(transactions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'expense-tracker-data.json';
    link.click();
    toast.success('Data exported successfully!');
  };

  const handleClearData = () => {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
      localStorage.removeItem('expense-transactions');
      toast.success('All data cleared');
      window.location.reload();
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Settings
        </h1>
        <p className="text-gray-600 mt-1">Manage your app preferences</p>
      </div>

      {/* Profile Settings */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Profile
        </h3>
        
        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Name</Label>
            <Input
              type="text"
              placeholder="Your Name"
              className="rounded-xl border-purple-200"
            />
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              placeholder="your.email@example.com"
              className="rounded-xl border-purple-200"
            />
          </div>

          <div className="space-y-2">
            <Label>Currency</Label>
            <Input
              type="text"
              value="₹ INR"
              disabled
              className="rounded-xl border-purple-200 bg-gray-50"
            />
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Preferences
        </h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-xl bg-purple-50 border border-purple-200">
            <div className="flex items-center gap-3">
              <Bell className="h-5 w-5 text-purple-600" />
              <div>
                <div className="font-medium text-gray-900">Notifications</div>
                <div className="text-sm text-gray-600">Receive expense reminders</div>
              </div>
            </div>
            <Switch checked={notifications} onCheckedChange={setNotifications} />
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-purple-50 border border-purple-200">
            <div className="flex items-center gap-3">
              {darkMode ? <Moon className="h-5 w-5 text-purple-600" /> : <Sun className="h-5 w-5 text-purple-600" />}
              <div>
                <div className="font-medium text-gray-900">Dark Mode</div>
                <div className="text-sm text-gray-600">Toggle dark theme</div>
              </div>
            </div>
            <Switch checked={darkMode} onCheckedChange={setDarkMode} />
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Data Management
        </h3>
        
        <div className="space-y-3">
          <Button
            onClick={handleExportData}
            variant="outline"
            className="w-full justify-start rounded-xl border-purple-200 hover:bg-purple-50"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Data (JSON)
          </Button>

          <Button
            variant="outline"
            className="w-full justify-start rounded-xl border-purple-200 hover:bg-purple-50"
          >
            <Upload className="h-4 w-4 mr-2" />
            Import Data
          </Button>

          <Button
            onClick={handleClearData}
            variant="outline"
            className="w-full justify-start rounded-xl border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Clear All Data
          </Button>
        </div>

        <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="text-sm text-blue-900">
            <strong>Note:</strong> Your data is stored locally in your browser. 
            Export regularly to prevent data loss.
          </div>
        </div>
      </div>

      {/* About */}
      <div className="bg-white/80 backdrop-blur-xl rounded-2xl p-6 shadow-xl border border-purple-100">
        <h3 className="text-lg font-semibold mb-4 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          About
        </h3>
        
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Version</span>
            <span className="font-medium text-gray-900">1.0.0</span>
          </div>
          <div className="flex justify-between">
            <span>Total Transactions</span>
            <span className="font-medium text-gray-900">{transactions.length}</span>
          </div>
          <div className="flex justify-between">
            <span>Storage Used</span>
            <span className="font-medium text-gray-900">
              {(new Blob([JSON.stringify(transactions)]).size / 1024).toFixed(2)} KB
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}