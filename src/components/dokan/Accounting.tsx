'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Expense, Sale, Purchase, AuditLog } from '@/types';
import {
  Plus,
  Eye,
  Edit,
  Trash2,
  Printer,
  History,
  X,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Wallet,
  Calculator,
  Calendar,
  FileText,
  Receipt
} from 'lucide-react';
import { formatCurrency } from '@/contexts/LanguageContext';

interface Props {
  expenses: Expense[];
  sales: Sale[];
  purchases: Purchase[];
  onAddExpense: (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateExpense?: (id: string, expense: Partial<Expense>) => Promise<void>;
  onDeleteExpense?: (id: string) => Promise<void>;
}

const categoryIcons: Record<string, string> = {
  Rent: '🏠',
  Utilities: '💡',
  Salaries: '👥',
  Supplies: '📦',
  Marketing: '📢',
  Other: '📋',
};

const categoryColors: Record<string, string> = {
  Rent: 'bg-purple-100 text-purple-700',
  Utilities: 'bg-yellow-100 text-yellow-700',
  Salaries: 'bg-blue-100 text-blue-700',
  Supplies: 'bg-green-100 text-green-700',
  Marketing: 'bg-pink-100 text-pink-700',
  Other: 'bg-slate-100 text-slate-700',
};

const Accounting: React.FC<Props> = ({ 
  expenses, 
  sales, 
  purchases, 
  onAddExpense,
  onUpdateExpense,
  onDeleteExpense
}) => {
  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [expenseToDelete, setExpenseToDelete] = useState<Expense | null>(null);
  const [auditExpense, setAuditExpense] = useState<Expense | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // Fetch audit logs when audit modal opens
  useEffect(() => {
    const fetchAuditLogs = async () => {
      if (!auditExpense) {
        setAuditLogs([]);
        return;
      }
      setIsLoadingAudit(true);
      try {
        const res = await fetch(`/api/audit-logs?entityType=Expense&entityId=${auditExpense.id}`);
        const logs = await res.json();
        setAuditLogs(logs);
      } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        setAuditLogs([]);
      } finally {
        setIsLoadingAudit(false);
      }
    };
    fetchAuditLogs();
  }, [auditExpense]);

  // Calculate totals
  const totals = useMemo(() => {
    const totalSales = sales.reduce((acc, s) => acc + s.total, 0);
    const totalPurchaseCosts = purchases.reduce((acc, p) => acc + p.total, 0);
    const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
    const netProfit = totalSales - totalPurchaseCosts - totalExpenses;
    
    return { totalSales, totalPurchaseCosts, totalExpenses, netProfit };
  }, [sales, purchases, expenses]);

  // Group expenses by date
  const groupedExpenses = useMemo(() => {
    const groups: Record<string, { expenses: Expense[]; dailyTotal: number }> = {};
    expenses.forEach(exp => {
      const dateKey = new Date(exp.date).toISOString().split('T')[0];
      if (!groups[dateKey]) groups[dateKey] = { expenses: [], dailyTotal: 0 };
      groups[dateKey].expenses.push(exp);
      groups[dateKey].dailyTotal += exp.amount;
    });
    return groups;
  }, [expenses]);

  const formatDate = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (dateStr === today) return "Today's Expenses";
    if (dateStr === yesterday) return "Yesterday's Expenses";
    return new Date(dateStr).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Handle add expense
  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    onAddExpense({
      date: new Date(),
      category: formData.get('category') as string,
      amount: Number(formData.get('amount')),
      description: formData.get('description') as string,
      paymentMethod: formData.get('paymentMethod') as string || 'Cash',
      reference: formData.get('reference') as string || '',
    });
    setIsModalOpen(false);
  };

  // Handle update expense
  const handleUpdateExpense = useCallback(async () => {
    console.log('handleUpdateExpense called');
    console.log('editingExpense:', editingExpense);
    console.log('onUpdateExpense exists:', !!onUpdateExpense);
    
    if (!editingExpense) {
      console.error('No editingExpense');
      return;
    }
    if (!onUpdateExpense) {
      console.error('No onUpdateExpense prop');
      return;
    }
    
    const updateData = {
      category: editingExpense.category,
      amount: Number(editingExpense.amount),
      description: editingExpense.description,
      paymentMethod: editingExpense.paymentMethod,
      reference: editingExpense.reference,
    };
    console.log('Calling onUpdateExpense with id:', editingExpense.id, 'data:', updateData);
    
    try {
      await onUpdateExpense(editingExpense.id, updateData);
      console.log('Update successful, closing modal');
      setEditingExpense(null);
    } catch (error) {
      console.error('Failed to update expense:', error);
      alert('Failed to update expense. Please try again.');
    }
  }, [editingExpense, onUpdateExpense]);

  // Handle delete expense
  const handleDeleteExpense = useCallback(async () => {
    if (!expenseToDelete || !onDeleteExpense) return;
    try {
      await onDeleteExpense(expenseToDelete.id);
      setExpenseToDelete(null);
    } catch (error) {
      console.error('Failed to delete expense:', error);
      alert('Failed to delete expense. Please try again.');
    }
  }, [expenseToDelete, onDeleteExpense]);

  // Print expense receipt
  const printExpenseReceipt = (expense: Expense) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Expense Receipt</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: monospace; font-size: 12px; width: 280px; padding: 10px; }
          .center { text-align: center; }
          .bold { font-weight: bold; }
          .divider { border-top: 1px dashed #000; margin: 8px 0; }
          .row { display: flex; justify-content: space-between; margin: 4px 0; }
          .total { font-size: 16px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="center bold">EXPENSE RECEIPT</div>
        <div class="divider"></div>
        <div class="row"><span>Date:</span><span>${new Date(expense.date).toLocaleDateString()}</span></div>
        <div class="row"><span>Time:</span><span>${new Date(expense.date).toLocaleTimeString()}</span></div>
        <div class="row"><span>Category:</span><span>${expense.category}</span></div>
        <div class="divider"></div>
        <div class="bold">${expense.description}</div>
        <div class="divider"></div>
        <div class="row total"><span>AMOUNT:</span><span>${formatCurrency(expense.amount)}</span></div>
        <div class="row"><span>Payment:</span><span>${expense.paymentMethod || 'Cash'}</span></div>
        ${expense.reference ? `<div class="row"><span>Ref:</span><span>${expense.reference}</span></div>` : ''}
        <div class="divider"></div>
        <div class="center">Expense Recorded</div>
      </body>
      </html>
    `;
    printWindow.document.write(content);
    printWindow.document.close();
    setTimeout(() => { printWindow.print(); }, 250);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 lg:mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Accounting & Finance</h1>
          <p className="text-slate-500 text-sm mt-1">Track all cash flow and net profitability</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Record Expense</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 lg:mb-8">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Revenue</p>
          </div>
          <h3 className="text-2xl font-black text-green-600">{formatCurrency(totals.totalSales)}</h3>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
              <Wallet className="w-5 h-5 text-orange-600" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Stock Costs</p>
          </div>
          <h3 className="text-2xl font-black text-orange-600">-{formatCurrency(totals.totalPurchaseCosts)}</h3>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
              <TrendingDown className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Expenses</p>
          </div>
          <h3 className="text-2xl font-black text-red-600">-{formatCurrency(totals.totalExpenses)}</h3>
        </div>
        
        <div className={`p-6 rounded-2xl shadow-lg ${totals.netProfit >= 0 ? 'bg-gradient-to-br from-blue-600 to-blue-700' : 'bg-gradient-to-br from-red-600 to-red-700'}`}>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Calculator className="w-5 h-5 text-white" />
            </div>
            <p className="text-xs font-bold text-white/70 uppercase tracking-wider">Net Profit</p>
          </div>
          <h3 className="text-2xl font-black text-white">{formatCurrency(totals.netProfit)}</h3>
        </div>
      </div>

      {/* Expense Journal */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-4 sm:p-6 border-b border-slate-100">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-slate-400" />
            Expense Journal
            <span className="ml-auto text-sm font-normal text-slate-400">
              {expenses.length} records
            </span>
          </h3>
        </div>

        {Object.keys(groupedExpenses).length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No expenses recorded</p>
          </div>
        ) : (
          Object.entries(groupedExpenses).map(([date, data]) => (
            <div key={date}>
              {/* Date Header */}
              <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-slate-900 text-white">
                <h4 className="font-bold">{formatDate(date)}</h4>
                <div className="text-right">
                  <p className="text-xs text-slate-300">Daily Total</p>
                  <span className="text-lg font-black">-{formatCurrency(data.dailyTotal)}</span>
                </div>
              </div>

              {/* Expenses Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left min-w-[700px]">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold">
                    <tr>
                      <th className="px-4 sm:px-6 py-3">Date & Time</th>
                      <th className="px-4 sm:px-6 py-3">Category</th>
                      <th className="px-4 sm:px-6 py-3">Description</th>
                      <th className="px-4 sm:px-6 py-3">Payment</th>
                      <th className="px-4 sm:px-6 py-3 text-right">Amount</th>
                      <th className="px-4 sm:px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.expenses.map(exp => (
                      <tr key={exp.id} className="hover:bg-red-50/50 transition-colors">
                        <td className="px-4 sm:px-6 py-4">
                          <div className="text-sm">
                            <p className="font-bold">{new Date(exp.date).toLocaleDateString()}</p>
                            <p className="text-xs text-slate-400">{new Date(exp.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${categoryColors[exp.category] || 'bg-slate-100 text-slate-700'}`}>
                            {categoryIcons[exp.category] || '📋'} {exp.category}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 text-sm font-medium max-w-[200px] truncate">{exp.description}</td>
                        <td className="px-4 sm:px-6 py-4 text-sm text-slate-500">{exp.paymentMethod || 'Cash'}</td>
                        <td className="px-4 sm:px-6 py-4 text-right font-bold text-red-600">-{formatCurrency(exp.amount)}</td>
                        <td className="px-4 sm:px-6 py-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setViewingExpense(exp)}
                              className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-all"
                              title="View"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => printExpenseReceipt(exp)}
                              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded transition-all"
                              title="Print Receipt"
                            >
                              <Receipt className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => printExpenseReceipt(exp)}
                              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-all"
                              title="Print"
                            >
                              <Printer className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setEditingExpense({ ...exp })}
                              className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded transition-all"
                              title="Edit"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setAuditExpense(exp)}
                              className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-all"
                              title="Audit"
                            >
                              <History className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setExpenseToDelete(exp)}
                              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-all"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-100 bg-red-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">New Expense</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            <form onSubmit={handleAddExpense} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Category</label>
                <select name="category" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-red-500 outline-none">
                  <option value="Rent">🏠 Rent</option>
                  <option value="Utilities">💡 Utilities</option>
                  <option value="Salaries">👥 Salaries</option>
                  <option value="Supplies">📦 Supplies</option>
                  <option value="Marketing">📢 Marketing</option>
                  <option value="Other">📋 Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Description</label>
                <input 
                  name="description" 
                  required 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-red-500 outline-none" 
                  placeholder="e.g. Electricity Bill - March 2024" 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input 
                    type="number" 
                    step="0.01" 
                    name="amount" 
                    required 
                    className="w-full p-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl focus:border-red-500 outline-none font-bold text-lg" 
                    placeholder="0.00"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Payment Method</label>
                  <select name="paymentMethod" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-red-500 outline-none">
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Mobile">Mobile</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Reference</label>
                  <input 
                    name="reference" 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-red-500 outline-none" 
                    placeholder="Optional"
                  />
                </div>
              </div>
              <button 
                type="submit" 
                className="w-full py-4 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 active:scale-95 transition-all"
              >
                Record Expense
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View Expense Modal */}
      {viewingExpense && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-lg shadow-2xl relative flex flex-col rounded-[20px] overflow-hidden my-8">
            <button
              onClick={() => setViewingExpense(null)}
              className="absolute top-4 right-4 text-slate-300 hover:text-slate-900 z-50 p-2 bg-slate-50 hover:bg-slate-100 rounded-full font-bold transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex-1 p-6 sm:p-8 bg-white text-slate-900">
              {/* Header */}
              <div className="border-b-4 border-red-600 pb-6 mb-6">
                <h1 className="text-2xl font-black tracking-tighter uppercase">EXPENSE RECEIPT</h1>
                <p className="text-sm text-slate-500 mt-2">
                  {new Date(viewingExpense.date).toLocaleDateString('en-US', { 
                    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
                  })}
                </p>
              </div>

              {/* Info */}
              <div className="bg-red-600 text-white p-6 rounded-2xl mb-6">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-xs font-bold text-red-200 uppercase mb-1">Category</p>
                    <p className="text-lg font-bold flex items-center gap-2">
                      {categoryIcons[viewingExpense.category]} {viewingExpense.category}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-red-200 uppercase mb-1">Amount</p>
                    <p className="text-3xl font-black">-{formatCurrency(viewingExpense.amount)}</p>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-slate-100">
                  <span className="text-slate-500">Description</span>
                  <span className="font-bold">{viewingExpense.description}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-slate-100">
                  <span className="text-slate-500">Payment Method</span>
                  <span className="font-bold">{viewingExpense.paymentMethod || 'Cash'}</span>
                </div>
                {viewingExpense.reference && (
                  <div className="flex justify-between py-3 border-b border-slate-100">
                    <span className="text-slate-500">Reference</span>
                    <span className="font-bold">{viewingExpense.reference}</span>
                  </div>
                )}
                <div className="flex justify-between py-3">
                  <span className="text-slate-500">Recorded</span>
                  <span className="text-sm">{new Date(viewingExpense.createdAt).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-slate-50 border-t flex gap-3">
              <button
                onClick={() => { setEditingExpense({ ...viewingExpense }); setViewingExpense(null); }}
                className="flex-1 py-3 bg-amber-500 text-white font-bold rounded-xl hover:bg-amber-600 transition-all"
              >
                <Edit className="w-4 h-4 inline mr-2" />
                Edit
              </button>
              <button
                onClick={() => printExpenseReceipt(viewingExpense)}
                className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all"
              >
                <Printer className="w-4 h-4 inline mr-2" />
                Print
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {editingExpense && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-md shadow-2xl relative flex flex-col rounded-[20px] overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-100 bg-amber-50">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Edit Expense</h2>
                <button 
                  onClick={() => setEditingExpense(null)}
                  className="w-8 h-8 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Category</label>
                <select 
                  value={editingExpense.category}
                  onChange={(e) => setEditingExpense({ ...editingExpense, category: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none"
                >
                  <option value="Rent">🏠 Rent</option>
                  <option value="Utilities">💡 Utilities</option>
                  <option value="Salaries">👥 Salaries</option>
                  <option value="Supplies">📦 Supplies</option>
                  <option value="Marketing">📢 Marketing</option>
                  <option value="Other">📋 Other</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Description</label>
                <input 
                  value={editingExpense.description}
                  onChange={(e) => setEditingExpense({ ...editingExpense, description: e.target.value })}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none" 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Amount</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input 
                    type="number"
                    step="0.01"
                    value={editingExpense.amount}
                    onChange={(e) => setEditingExpense({ ...editingExpense, amount: Number(e.target.value) })}
                    className="w-full p-3 pl-8 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none font-bold text-lg" 
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Payment</label>
                  <select 
                    value={editingExpense.paymentMethod || 'Cash'}
                    onChange={(e) => setEditingExpense({ ...editingExpense, paymentMethod: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Mobile">Mobile</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Reference</label>
                  <input 
                    value={editingExpense.reference || ''}
                    onChange={(e) => setEditingExpense({ ...editingExpense, reference: e.target.value })}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-amber-500 outline-none" 
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t flex gap-3">
              <button
                onClick={() => setEditingExpense(null)}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleUpdateExpense}
                className="flex-1 py-3 bg-amber-500 text-white font-bold rounded-xl hover:bg-amber-600 transition-all"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {expenseToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-[32px] w-full max-w-md p-6 sm:p-8 shadow-2xl border border-slate-100">
            <div className="w-14 h-14 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-center text-slate-900 uppercase tracking-tight">Delete Expense?</h3>
            <p className="text-slate-500 text-center mt-4 font-medium text-sm">
              {expenseToDelete.description}
            </p>
            <p className="text-slate-400 text-center mt-2 text-xs">
              Category: {expenseToDelete.category} | Amount: {formatCurrency(expenseToDelete.amount)}
            </p>
            <p className="text-red-500 text-center mt-4 text-sm font-medium">
              Net profit will be recalculated automatically.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button
                onClick={() => setExpenseToDelete(null)}
                className="py-3 bg-slate-100 text-slate-500 font-bold rounded-xl uppercase text-xs tracking-widest hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteExpense}
                className="py-3 bg-red-600 text-white font-bold rounded-xl uppercase text-xs tracking-widest shadow-lg hover:bg-red-700 active:scale-95 transition-all"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Trail Modal */}
      {auditExpense && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-2xl shadow-2xl relative flex flex-col rounded-[20px] overflow-hidden my-8">
            <div className="p-4 sm:p-6 border-b border-slate-100 bg-purple-50 sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <History className="w-5 h-5 text-purple-600" />
                    Audit Trail
                  </h2>
                  <p className="text-sm text-slate-500">{auditExpense.description}</p>
                </div>
                <button
                  onClick={() => setAuditExpense(null)}
                  className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* Expense Info */}
              <div className="bg-red-600 text-white p-4 rounded-xl mb-6">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                  <div>
                    <p className="text-xs font-bold text-red-200 uppercase">Created</p>
                    <p className="text-sm font-bold">{new Date(auditExpense.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-red-200 uppercase">Category</p>
                    <p className="text-sm font-bold">{auditExpense.category}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-red-200 uppercase">Amount</p>
                    <p className="text-sm font-bold">{formatCurrency(auditExpense.amount)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-red-200 uppercase">Payment</p>
                    <p className="text-sm font-bold">{auditExpense.paymentMethod || 'Cash'}</p>
                  </div>
                </div>
              </div>

              {/* Audit Timeline */}
              <div className="space-y-4">
                {isLoadingAudit ? (
                  <div className="text-center py-8">
                    <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
                    <p className="text-slate-400 text-sm mt-2">Loading audit trail...</p>
                  </div>
                ) : auditLogs.length > 0 ? (
                  auditLogs.map((log, idx) => (
                    <div key={log.id || idx} className="flex gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        log.action === 'create' ? 'bg-green-100' :
                        log.action === 'update' ? 'bg-yellow-100' :
                        log.action === 'delete' ? 'bg-red-100' : 'bg-slate-100'
                      }`}>
                        {log.action === 'create' ? <Plus className="w-5 h-5 text-green-600" /> :
                         log.action === 'update' ? <Edit className="w-5 h-5 text-yellow-600" /> :
                         <Trash2 className="w-5 h-5 text-red-600" />}
                      </div>
                      <div className="flex-1 pb-4 border-b border-slate-100">
                        <p className="font-bold text-slate-900 capitalize">{log.action}</p>
                        <p className="text-sm text-slate-500">{new Date(log.createdAt).toLocaleString()}</p>
                        {log.notes && <p className="text-sm text-slate-600 mt-1">{log.notes}</p>}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex gap-4">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center shrink-0">
                      <Plus className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1 pb-4 border-b border-slate-100">
                      <p className="font-bold text-slate-900">Expense Created</p>
                      <p className="text-sm text-slate-500">{new Date(auditExpense.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-slate-50 border-t sticky bottom-0">
              <button
                onClick={() => setAuditExpense(null)}
                className="w-full py-4 bg-slate-200 text-slate-700 font-bold rounded-2xl hover:bg-slate-300 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Accounting;
