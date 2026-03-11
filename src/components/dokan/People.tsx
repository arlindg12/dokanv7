'use client';

import React, { useState, useMemo } from 'react';
import { Customer, Supplier, Sale, SaleItem, Purchase } from '@/types';
import { Search, Plus, Eye, Trash2, Printer, Edit, Plus as PlusIcon, Minus, X, ShoppingCart, DollarSign, Calendar, TrendingUp, Package, Phone, MapPin, Mail, FileText, CreditCard, Wallet, Truck } from 'lucide-react';

interface Props {
  type: 'Customer' | 'Supplier';
  data: Customer[] | Supplier[];
  sales?: Sale[];
  purchases?: Purchase[];
  products?: { id: string; name: string; salePrice: number; stock: number }[];
  onAdd: (item: any) => void;
  onUpdate: (id: string, item: any) => void;
  onDelete: (id: string) => void;
  onUpdateSale?: (id: string, sale: Partial<Sale>) => void;
  settings: any;
}

const People: React.FC<Props> = ({ type, data, sales = [], purchases = [], products = [], onAdd, onUpdate, onDelete, onUpdateSale, settings }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<any>(null);
  const [viewingSale, setViewingSale] = useState<Sale | null>(null);
  const [viewingPurchase, setViewingPurchase] = useState<Purchase | null>(null);
  const [editingSale, setEditingSale] = useState<Sale | null>(null);
  const [itemToDelete, setItemToDelete] = useState<any>(null);

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    ('phone' in item && item.phone.includes(searchTerm)) ||
    ('contact' in item && item.contact.includes(searchTerm))
  );

  // Get person's sales/purchase history
  const personHistory = useMemo(() => {
    if (!selectedPerson) return [];
    if (type === 'Customer') {
      return sales.filter(s => s.customerId === selectedPerson.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    } else {
      // For suppliers, return purchases
      return purchases.filter(p => p.supplierId === selectedPerson.id).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }
  }, [selectedPerson, sales, purchases, type]);

  // Calculate statistics
  const customerStats = useMemo(() => {
    if (!selectedPerson) return null;
    
    if (type === 'Customer') {
      const history = personHistory as Sale[];
      const totalOrders = history.length;
      const totalSpent = history.reduce((sum, sale) => sum + sale.total, 0);
      const totalPaid = history.reduce((sum, sale) => sum + sale.paid, 0);
      const totalDue = history.reduce((sum, sale) => sum + sale.due, 0);
      const avgOrderValue = totalOrders > 0 ? totalSpent / totalOrders : 0;
      const completedOrders = history.filter(s => s.status === 'Completed').length;
      const pendingPayments = history.filter(s => s.paymentStatus !== 'Paid').length;
      
      return {
        totalOrders,
        totalSpent,
        totalPaid,
        totalDue,
        avgOrderValue,
        completedOrders,
        pendingPayments
      };
    } else {
      // Supplier stats
      const history = personHistory as Purchase[];
      const totalOrders = history.length;
      const totalAmount = history.reduce((sum, p) => sum + p.total, 0);
      const totalPaid = history.reduce((sum, p) => sum + p.paid, 0);
      const totalBalance = history.reduce((sum, p) => sum + p.balance, 0);
      const avgOrderValue = totalOrders > 0 ? totalAmount / totalOrders : 0;
      
      return {
        totalOrders,
        totalSpent: totalAmount,
        totalPaid,
        totalDue: totalBalance,
        avgOrderValue,
        completedOrders: totalOrders,
        pendingPayments: history.filter(p => p.paymentStatus !== 'Paid').length
      };
    }
  }, [selectedPerson, personHistory, type]);

  const handleSave = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name') as string;
    const contact = formData.get('contact') as string;
    const amount = Number(formData.get('amount') || 0);
    if (!name || !contact) return;
    
    if (type === 'Customer') {
      onAdd({ name, phone: contact, due: amount });
    } else {
      onAdd({ name, contact, balance: amount });
    }
    setIsModalOpen(false);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      onDelete(itemToDelete.id);
      setItemToDelete(null);
    }
  };

  // Helper function to get item name
  const getItemName = (item: SaleItem) => item.productName || item.name || 'Unknown Product';
  
  // Helper function to get item price
  const getItemPrice = (item: SaleItem) => item.unitPrice || item.price || 0;
  
  // Helper function to get item total
  const getItemTotal = (item: SaleItem) => item.totalPrice || item.total || 0;

  // Edit sale functions
  const updateEditItem = (productId: string, value: number) => {
    if (!editingSale) return;
    const newItems = editingSale.items.map(item => {
      if (item.productId === productId) {
        const newQty = Math.max(1, value);
        const unitPrice = getItemPrice(item);
        const totalPrice = newQty * unitPrice;
        return { ...item, quantity: newQty, totalPrice, total: totalPrice };
      }
      return item;
    });
    const subtotal = newItems.reduce((acc, item) => acc + getItemTotal(item), 0);
    const discount = editingSale.cartDiscount || 0;
    const total = subtotal - discount;
    setEditingSale({ ...editingSale, items: newItems, subtotal, total, due: Math.max(0, total - editingSale.paid) });
  };

  const removeEditItem = (productId: string) => {
    if (!editingSale) return;
    const newItems = editingSale.items.filter(item => item.productId !== productId);
    const subtotal = newItems.reduce((acc, item) => acc + getItemTotal(item), 0);
    const discount = editingSale.cartDiscount || 0;
    const total = subtotal - discount;
    setEditingSale({ ...editingSale, items: newItems, subtotal, total, due: Math.max(0, total - editingSale.paid) });
  };

  const addProductToEdit = (productId: string) => {
    if (!editingSale) return;
    const product = products.find(p => p.id === productId);
    if (!product) return;
    const exists = editingSale.items.find(item => item.productId === productId);
    if (exists) {
      updateEditItem(productId, exists.quantity + 1);
      return;
    }
    const newItem: SaleItem = {
      productId: product.id,
      productName: product.name,
      name: product.name,
      quantity: 1,
      unitPrice: product.salePrice,
      price: product.salePrice,
      totalPrice: product.salePrice,
      total: product.salePrice
    };
    const newItems = [...editingSale.items, newItem];
    const subtotal = newItems.reduce((acc, item) => acc + getItemTotal(item), 0);
    const discount = editingSale.cartDiscount || 0;
    const total = subtotal - discount;
    setEditingSale({ ...editingSale, items: newItems, subtotal, total, due: Math.max(0, total - editingSale.paid) });
  };

  const updateEditDiscount = (discount: number) => {
    if (!editingSale) return;
    const total = editingSale.subtotal - discount;
    setEditingSale({ ...editingSale, cartDiscount: discount, discount, total, due: Math.max(0, total - editingSale.paid) });
  };

  const updateEditPaid = (paid: number) => {
    if (!editingSale) return;
    setEditingSale({ ...editingSale, paid, due: Math.max(0, editingSale.total - paid) });
  };

  const saveEdit = () => {
    if (!editingSale || !onUpdateSale) return;
    onUpdateSale(editingSale.id, editingSale);
    setEditingSale(null);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6 lg:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">{type} Management</h1>
          <p className="text-slate-500 text-sm mt-1">Track your {type.toLowerCase()} records and balances</p>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
            <input 
              type="text" 
              placeholder={`Search ${type.toLowerCase()}s...`} 
              className="w-full sm:w-64 pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 transition-all" 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)} 
            />
          </div>
          <button 
            onClick={() => setIsModalOpen(true)} 
            className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/20 hover:bg-blue-700 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add {type}</span>
          </button>
        </div>
      </div>

      {/* Customer/Supplier Cards - Mobile & Desktop */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredData.map(item => {
          const customerSales = type === 'Customer' ? sales.filter(s => s.customerId === item.id) : [];
          const supplierPurchases = type === 'Supplier' ? purchases.filter(p => p.supplierId === item.id) : [];
          const totalAmount = type === 'Customer' 
            ? customerSales.reduce((sum, s) => sum + s.total, 0)
            : supplierPurchases.reduce((sum, p) => sum + p.total, 0);
          const totalOrders = type === 'Customer' ? customerSales.length : supplierPurchases.length;
          
          return (
            <div 
              key={item.id} 
              className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 hover:shadow-lg hover:border-blue-200 transition-all cursor-pointer group"
              onClick={() => setSelectedPerson(item)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white text-lg shadow-lg group-hover:scale-105 transition ${
                    type === 'Customer' 
                      ? 'bg-gradient-to-br from-blue-500 to-blue-600 shadow-blue-500/30' 
                      : 'bg-gradient-to-br from-green-500 to-green-600 shadow-green-500/30'
                  }`}>
                    {item.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{item.name}</h3>
                    <p className="text-xs text-blue-600 font-medium">View History →</p>
                  </div>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); setItemToDelete(item); }} 
                  className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{'phone' in item ? item.phone : 'contact' in item ? item.contact : 'N/A'}</span>
                </div>
                
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs text-slate-500">Total Orders</span>
                  <span className="font-bold text-slate-900">{totalOrders}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{type === 'Customer' ? 'Total Spent' : 'Total Purchases'}</span>
                  <span className="font-bold text-green-600">${totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">{type === 'Customer' ? 'Current Due' : 'Payable Balance'}</span>
                  <span className={`font-bold ${(('due' in item && item.due > 0) || ('balance' in item && item.balance > 0)) ? 'text-red-600' : 'text-slate-400'}`}>
                    ${(('due' in item ? item.due : 0) || ('balance' in item ? item.balance : 0) || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty State */}
      {filteredData.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-100 p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8 text-slate-400" />
          </div>
          <p className="font-medium text-slate-600">No {type.toLowerCase()}s found</p>
          <p className="text-slate-400 text-sm mt-1">Add your first {type.toLowerCase()} to get started</p>
        </div>
      )}

      {/* Customer Detail Modal - Full History */}
      {selectedPerson && (
        <div className="fixed inset-0 z-[160] flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-[32px] w-full max-w-5xl max-h-[95vh] sm:h-[90vh] flex flex-col shadow-2xl overflow-hidden my-4">
            {/* Header */}
            <div className="p-4 sm:p-6 lg:p-8 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white shrink-0">
              <div className="flex items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center text-white text-xl sm:text-2xl font-bold shadow-xl shadow-blue-500/30">
                    {selectedPerson.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900">{selectedPerson.name}</h2>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-slate-500">
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {selectedPerson.phone || selectedPerson.contact}
                      </span>
                      <span className="text-slate-300">|</span>
                      <span className="text-xs">ID: #{selectedPerson.id.slice(0, 6).toUpperCase()}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedPerson(null)} 
                  className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 transition shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Stats Cards - Customer Only */}
            {type === 'Customer' && customerStats && (
              <div className="px-4 sm:px-6 lg:px-8 py-4 bg-slate-50 border-b border-slate-100 shrink-0">
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <ShoppingCart className="w-4 h-4" />
                      <span className="text-xs font-medium">Orders</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900">{customerStats.totalOrders}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-xs font-medium">Total Spent</span>
                    </div>
                    <p className="text-xl font-bold text-green-600">${customerStats.totalSpent.toFixed(2)}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <DollarSign className="w-4 h-4" />
                      <span className="text-xs font-medium">Paid</span>
                    </div>
                    <p className="text-xl font-bold text-blue-600">${customerStats.totalPaid.toFixed(2)}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <Wallet className="w-4 h-4" />
                      <span className="text-xs font-medium">Due</span>
                    </div>
                    <p className="text-xl font-bold text-red-600">${customerStats.totalDue.toFixed(2)}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span className="text-xs font-medium">Avg Order</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900">${customerStats.avgOrderValue.toFixed(2)}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <FileText className="w-4 h-4" />
                      <span className="text-xs font-medium">Completed</span>
                    </div>
                    <p className="text-xl font-bold text-slate-900">{customerStats.completedOrders}</p>
                  </div>
                  <div className="bg-white p-3 rounded-xl border border-slate-100 col-span-2 sm:col-span-1">
                    <div className="flex items-center gap-2 text-slate-500 mb-1">
                      <CreditCard className="w-4 h-4" />
                      <span className="text-xs font-medium">Pending</span>
                    </div>
                    <p className="text-xl font-bold text-orange-600">{customerStats.pendingPayments}</p>
                  </div>
                </div>
              </div>
            )}

            {/* History List */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                {type === 'Customer' ? <ShoppingCart className="w-4 h-4" /> : <Truck className="w-4 h-4" />}
                {type === 'Customer' ? 'Purchase History' : 'Purchase Orders'} ({personHistory.length})
              </h3>

              {personHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-16 text-slate-400">
                  {type === 'Customer' ? <ShoppingCart className="w-16 h-16 mb-4 opacity-50" /> : <Truck className="w-16 h-16 mb-4 opacity-50" />}
                  <p className="font-bold">No {type === 'Customer' ? 'purchase' : 'supply'} history</p>
                  <p className="text-sm mt-1">This {type.toLowerCase()} hasn&apos;t made any {type === 'Customer' ? 'purchases' : 'supplies'} yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {personHistory.map((record) => {
                    const sale = type === 'Customer' ? record as Sale : null;
                    const purchase = type === 'Supplier' ? record as Purchase : null;
                    const id = sale?.id || purchase?.id || '';
                    const date = sale?.date || purchase?.date || new Date();
                    const total = sale?.total || purchase?.total || 0;
                    const paid = sale?.paid || purchase?.paid || 0;
                    const due = sale?.due || purchase?.balance || 0;
                    const paymentStatus = sale?.paymentStatus || purchase?.paymentStatus || 'Pending';
                    const status = sale?.status || purchase?.status || 'Pending';
                    const items = sale?.items || purchase?.items || [];
                    
                    return (
                      <div 
                        key={id} 
                        className="bg-white border border-slate-100 rounded-xl p-4 hover:border-blue-200 hover:shadow-md transition-all"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          {/* Date & Invoice */}
                          <div className="flex items-center gap-4">
                            <div className="bg-slate-100 px-3 py-2 rounded-lg text-center min-w-[60px]">
                              <p className="text-xs font-bold text-slate-500 uppercase">
                                {new Date(date).toLocaleDateString('en-US', { month: 'short' })}
                              </p>
                              <p className="text-lg font-bold text-slate-900">
                                {new Date(date).getDate()}
                              </p>
                            </div>
                            <div>
                              <p className="font-bold text-slate-900 text-sm sm:text-base">
                                #{(purchase?.purchaseNumber || id.slice(0, 8)).toUpperCase()}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                  paymentStatus === 'Paid' 
                                    ? 'bg-green-100 text-green-700' 
                                    : paymentStatus === 'Partial' 
                                    ? 'bg-orange-100 text-orange-700' 
                                    : 'bg-red-100 text-red-700'
                                }`}>
                                  {paymentStatus}
                                </span>
                                <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                                  status === 'Completed' || status === 'Received'
                                    ? 'bg-blue-100 text-blue-700' 
                                    : 'bg-slate-100 text-slate-600'
                                }`}>
                                  {status}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {items.length} items
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Amounts */}
                          <div className="flex items-center gap-4 sm:gap-6">
                            <div className="flex gap-4 sm:gap-6 text-sm">
                              <div className="text-right">
                                <p className="text-xs text-slate-500">Total</p>
                                <p className="font-bold text-slate-900">${total.toFixed(2)}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-slate-500">Paid</p>
                                <p className="font-bold text-green-600">${paid.toFixed(2)}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-slate-500">{type === 'Customer' ? 'Due' : 'Balance'}</p>
                                <p className={`font-bold ${due > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                                  ${due.toFixed(2)}
                                </p>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-2">
                              <button 
                                onClick={() => sale ? setViewingSale(sale) : purchase && setViewingPurchase(purchase)} 
                                className="w-9 h-9 bg-slate-100 hover:bg-blue-600 text-slate-500 hover:text-white rounded-lg flex items-center justify-center transition"
                                title="View Details"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              {sale && (
                                <>
                                  <button 
                                    onClick={() => setEditingSale({...sale})} 
                                    className="w-9 h-9 bg-slate-100 hover:bg-green-600 text-slate-500 hover:text-white rounded-lg flex items-center justify-center transition"
                                    title="Edit"
                                  >
                                    <Edit className="w-4 h-4" />
                                  </button>
                                  <button 
                                    onClick={() => setViewingSale(sale)} 
                                    className="w-9 h-9 bg-slate-100 hover:bg-slate-900 text-slate-500 hover:text-white rounded-lg flex items-center justify-center transition"
                                    title="Print"
                                  >
                                    <Printer className="w-4 h-4" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Expandable Items Preview */}
                        <div className="mt-3 pt-3 border-t border-slate-100">
                          <p className="text-xs text-slate-500 font-medium mb-2">Items:</p>
                          <div className="flex flex-wrap gap-2">
                            {items.slice(0, 4).map((item, idx) => (
                              <span 
                                key={idx} 
                                className="text-xs bg-slate-50 px-2 py-1 rounded-md text-slate-600"
                              >
                                {(item.productName || item.name || 'Product')} × {item.quantity}
                              </span>
                            ))}
                            {items.length > 4 && (
                              <span className="text-xs bg-blue-50 px-2 py-1 rounded-md text-blue-600 font-medium">
                                +{items.length - 4} more
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* View Sale Modal */}
      {viewingSale && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-4xl shadow-2xl relative flex flex-col rounded-2xl overflow-hidden my-4">
            <button 
              onClick={() => setViewingSale(null)} 
              className="absolute top-4 right-4 w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-500 z-50 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex-1 p-6 sm:p-8 lg:p-12 bg-white text-slate-900 overflow-y-auto" id="printable-area">
              {/* Invoice Header */}
              <div className="border-b-4 border-slate-900 pb-6 mb-6">
                <h1 className="text-2xl sm:text-3xl font-black tracking-tight uppercase text-slate-900">
                  {settings?.shopName || 'Dokan'}
                </h1>
                <p className="text-sm font-bold text-blue-600 mt-1">{settings?.shopBio || ''}</p>
                <p className="text-xs text-slate-500 mt-2">{settings?.shopAddress || ''} | {settings?.shopContact || ''}</p>
              </div>

              {/* Customer & Invoice Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 bg-slate-900 p-4 sm:p-6 rounded-2xl text-white">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Customer</p>
                  <p className="text-lg font-bold">{viewingSale.customerName}</p>
                </div>
                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase mb-1">Invoice ID</p>
                  <p className="text-lg font-bold font-mono">#{viewingSale.id.slice(0, 8).toUpperCase()}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    {new Date(viewingSale.date).toLocaleDateString('en-US', { 
                      year: 'numeric', month: 'long', day: 'numeric' 
                    })}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="overflow-x-auto mb-8">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="bg-slate-100 text-slate-900 border-b-2 border-slate-900">
                      <th className="py-3 px-3 text-left text-xs font-bold uppercase">Item</th>
                      <th className="py-3 px-3 text-center text-xs font-bold uppercase">Qty</th>
                      <th className="py-3 px-3 text-right text-xs font-bold uppercase">Price</th>
                      <th className="py-3 px-3 text-right text-xs font-bold uppercase">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 border-b-2 border-slate-900">
                    {viewingSale.items.map((item, idx) => (
                      <tr key={idx}>
                        <td className="py-3 px-3 font-medium text-sm">{getItemName(item)}</td>
                        <td className="py-3 px-3 text-sm text-center">{item.quantity}</td>
                        <td className="py-3 px-3 text-sm text-right">${getItemPrice(item).toFixed(2)}</td>
                        <td className="py-3 px-3 text-sm text-right font-bold">${getItemTotal(item).toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-64 sm:w-72 space-y-2">
                  <div className="flex justify-between py-2 px-3 border-b text-sm">
                    <span className="text-slate-500">Subtotal</span>
                    <span className="font-bold">${viewingSale.subtotal.toFixed(2)}</span>
                  </div>
                  {(viewingSale.cartDiscount > 0 || viewingSale.itemDiscount > 0) && (
                    <div className="flex justify-between py-2 px-3 border-b text-sm">
                      <span className="text-slate-500">Discount</span>
                      <span className="font-bold text-red-600">-${(viewingSale.cartDiscount + (viewingSale.itemDiscount || 0)).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-2 px-3 border-b text-sm">
                    <span className="text-slate-500">Paid</span>
                    <span className="font-bold text-green-600">${viewingSale.paid.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-2 px-3 border-b text-sm">
                    <span className="text-slate-500">Due</span>
                    <span className={`font-bold ${viewingSale.due > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                      ${viewingSale.due.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-xl mt-2">
                    <span className="text-xs font-bold uppercase">Total</span>
                    <span className="text-2xl font-black">${viewingSale.total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-4 sm:p-6 bg-slate-50 border-t flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => { setEditingSale({...viewingSale}); setViewingSale(null); }} 
                className="flex-1 py-3 sm:py-4 bg-green-600 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-green-700 transition"
              >
                <Edit className="w-5 h-5" />
                <span>Edit Sale</span>
              </button>
              <button 
                onClick={() => window.print()} 
                className="flex-1 py-3 sm:py-4 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition"
              >
                <Printer className="w-5 h-5" />
                <span>Print Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Sale Modal */}
      {editingSale && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-3xl shadow-2xl relative flex flex-col rounded-2xl overflow-hidden my-4">
            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50 shrink-0">
              <div>
                <h2 className="text-lg sm:text-xl font-bold">Edit Sale #{editingSale.id.slice(0, 8).toUpperCase()}</h2>
                <p className="text-sm text-slate-500">Customer: {editingSale.customerName}</p>
              </div>
              <button 
                onClick={() => setEditingSale(null)} 
                className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 sm:p-6">
              {/* Items */}
              <div className="mb-6">
                <h3 className="text-sm font-bold text-slate-500 uppercase mb-3">Items</h3>
                <div className="space-y-2">
                  {editingSale.items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between bg-slate-50 p-3 rounded-xl">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">{getItemName(item)}</p>
                        <p className="text-sm text-slate-500">${getItemPrice(item).toFixed(2)} each</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1 bg-white rounded-lg p-1 border">
                          <button 
                            onClick={() => updateEditItem(item.productId, item.quantity - 1)} 
                            className="w-8 h-8 flex items-center justify-center bg-slate-100 rounded-md hover:bg-slate-200 transition"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="w-8 text-center font-bold">{item.quantity}</span>
                          <button 
                            onClick={() => updateEditItem(item.productId, item.quantity + 1)} 
                            className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-md hover:bg-blue-700 transition"
                          >
                            <PlusIcon className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="w-20 text-right font-bold">${getItemTotal(item).toFixed(2)}</p>
                        <button 
                          onClick={() => removeEditItem(item.productId)} 
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Add Product */}
                <div className="mt-4">
                  <select 
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-sm"
                    onChange={(e) => { if (e.target.value) { addProductToEdit(e.target.value); e.target.value = ''; } }}
                    value=""
                  >
                    <option value="">+ Add Product</option>
                    {products.filter(p => !editingSale.items.find(i => i.productId === p.id)).map(p => (
                      <option key={p.id} value={p.id}>{p.name} (${p.salePrice.toFixed(2)}) - Stock: {p.stock}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Totals */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Discount ($)</label>
                  <input 
                    type="number" 
                    value={editingSale.cartDiscount || 0} 
                    onChange={(e) => updateEditDiscount(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Paid Amount ($)</label>
                  <input 
                    type="number" 
                    value={editingSale.paid || 0} 
                    onChange={(e) => updateEditPaid(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
              </div>

              {/* Summary */}
              <div className="bg-slate-900 text-white p-4 sm:p-6 rounded-2xl">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Subtotal</p>
                    <p className="text-xl sm:text-2xl font-black">${editingSale.subtotal.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Total</p>
                    <p className="text-xl sm:text-2xl font-black">${editingSale.total.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase">Due</p>
                    <p className="text-xl sm:text-2xl font-black text-red-400">${editingSale.due.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 sm:p-6 bg-slate-50 border-t flex flex-col sm:flex-row gap-3 shrink-0">
              <button 
                onClick={() => setEditingSale(null)} 
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition"
              >
                Cancel
              </button>
              <button 
                onClick={saveEdit} 
                className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl shadow-lg hover:bg-green-700 transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {itemToDelete && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl">
            <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-center text-slate-900">Delete {type}?</h3>
            <p className="text-slate-500 text-center mt-2">
              Are you sure you want to delete <span className="font-bold text-slate-900">&quot;{itemToDelete.name}&quot;</span>? This action cannot be undone.
            </p>
            <div className="grid grid-cols-2 gap-3 mt-6">
              <button 
                onClick={() => setItemToDelete(null)} 
                className="py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition"
              >
                Cancel
              </button>
              <button 
                onClick={confirmDelete} 
                className="py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-4 sm:p-6 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-xl font-bold">Add New {type}</h2>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:text-slate-900 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-4 sm:p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">Name</label>
                <input 
                  name="name" 
                  required 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition" 
                  placeholder="Enter full name" 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                  {type === 'Customer' ? 'Phone Number' : 'Contact'}
                </label>
                <input 
                  name="contact" 
                  required 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition" 
                  placeholder="Enter phone number" 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase block mb-2">
                  Initial {type === 'Customer' ? 'Due' : 'Balance'}
                </label>
                <input 
                  type="number" 
                  name="amount" 
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition" 
                  placeholder="0.00" 
                />
              </div>
              <button 
                type="submit" 
                className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition"
              >
                Add {type}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* View Purchase Modal */}
      {viewingPurchase && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto">
          <div className="bg-white w-full max-w-2xl shadow-2xl relative flex flex-col rounded-2xl overflow-hidden my-4">
            <button 
              onClick={() => setViewingPurchase(null)} 
              className="absolute top-4 right-4 w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-500 z-50 transition"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="flex-1 p-6 sm:p-8 bg-white text-slate-900 overflow-y-auto">
              {/* Header */}
              <div className="text-center border-b pb-6 mb-6">
                <h2 className="text-2xl font-black uppercase tracking-tighter">Purchase Order</h2>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">
                  #{viewingPurchase.purchaseNumber || viewingPurchase.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              
              <div className="flex justify-between mb-8">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Supplier</p>
                  <p className="font-bold text-slate-900">{viewingPurchase.supplierName}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Date</p>
                  <p className="font-bold text-slate-900">{new Date(viewingPurchase.date).toLocaleDateString()}</p>
                </div>
              </div>
              
              <table className="w-full mb-8">
                <thead>
                  <tr className="border-b text-xs uppercase text-slate-400">
                    <th className="text-left py-2">Product Name</th>
                    <th className="text-center">Qty</th>
                    <th className="text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {viewingPurchase.items.map((item, i) => (
                    <tr key={i} className="border-b border-slate-50 text-xs">
                      <td className="py-3 font-bold uppercase">{item.productName || 'Product'}</td>
                      <td className="text-center font-bold">{item.quantity}</td>
                      <td className="text-right font-bold">${item.totalPrice.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              
              <div className="flex justify-between items-end pt-4">
                <div>
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest ${viewingPurchase.balance > 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                    {viewingPurchase.balance > 0 ? `Due: $${viewingPurchase.balance.toFixed(2)}` : 'Fully Paid'}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total</p>
                  <p className="text-3xl font-black tracking-tighter">${viewingPurchase.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
            
            <div className="p-4 sm:p-6 bg-slate-50 border-t flex gap-3 shrink-0">
              <button 
                onClick={() => setViewingPurchase(null)} 
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition"
              >
                Close
              </button>
              <button 
                onClick={() => window.print()} 
                className="flex-1 py-3 bg-slate-900 text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-800 transition"
              >
                <Printer className="w-5 h-5" />
                <span>Print</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default People;
