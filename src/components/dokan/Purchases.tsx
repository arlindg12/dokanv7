'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Product, Supplier, Purchase, PurchaseItem, AuditLog, PurchasePayment } from '@/types';
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Printer,
  RotateCcw,
  CreditCard,
  History,
  X,
  Minus,
  Package,
  CheckCircle,
  Clock,
  Receipt,
  Pencil,
  Banknote,
  Check,
  Truck,
  Building2,
  UserCircle,
  ShoppingCart,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Scan,
  Barcode,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';
import { printCompactMemo } from '@/lib/printMemo';
import { formatCurrency as formatBDT, CURRENCY_SYMBOL } from '@/contexts/LanguageContext';

interface Props {
  products: Product[];
  suppliers: Supplier[];
  purchases: Purchase[];
  onAddPurchase: (purchase: Omit<Purchase, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onDeletePurchase: (id: string) => void;
  onUpdatePurchase?: (id: string, purchase: Partial<Purchase>, auditLog?: Partial<AuditLog>) => void;
}

interface PurchaseWithAudit extends Purchase {
  auditLogs?: AuditLog[];
}

const Purchases: React.FC<Props> = ({ products, suppliers, purchases, onAddPurchase, onDeletePurchase, onUpdatePurchase }) => {
  // Purchase creation states (POS-like)
  const [cart, setCart] = useState<PurchaseItem[]>([]);
  const [paidAmount, setPaidAmount] = useState(0);
  const [discountValue, setDiscountValue] = useState(0);
  const [discountType, setDiscountType] = useState<'fixed' | 'percent'>('fixed');
  const [productSearch, setProductSearch] = useState('');
  const [supplierSearch, setSupplierSearch] = useState('');
  const [isSupplierDropdownOpen, setIsSupplierDropdownOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState('');
  
  // UI States
  const [showCheckout, setShowCheckout] = useState(false);
  const [showMobileCart, setShowMobileCart] = useState(false);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<string>('');
  
  // Action modal states
  const [viewingPurchase, setViewingPurchase] = useState<Purchase | null>(null);
  const [purchaseToDelete, setPurchaseToDelete] = useState<Purchase | null>(null);
  const [paymentPurchase, setPaymentPurchase] = useState<Purchase | null>(null);
  const [returnPurchase, setReturnPurchase] = useState<Purchase | null>(null);
  const [auditPurchase, setAuditPurchase] = useState<PurchaseWithAudit | null>(null);
  const [editingPurchase, setEditingPurchase] = useState<Purchase | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  
  // Payment state
  const [additionalPayment, setAdditionalPayment] = useState({ amount: 0, method: 'Cash', notes: '' });
  
  // Return items state
  const [returnItems, setReturnItems] = useState<Record<string, number>>({});
  
  // Edit purchase state
  const [editProductSearch, setEditProductSearch] = useState('');
  const [editShowProductSearch, setEditShowProductSearch] = useState(false);
  
  // QR Scanner state
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  const [scannerInput, setScannerInput] = useState('');
  
  // Purchase History state
  const [showPurchaseHistory, setShowPurchaseHistory] = useState(false);

  // Calculations
  const subtotal = useMemo(() => cart.reduce((acc, item) => acc + item.totalPrice, 0), [cart]);
  
  const discountAmount = useMemo(() => {
    if (discountType === 'percent') {
      return (subtotal * discountValue) / 100;
    }
    return discountValue;
  }, [subtotal, discountValue, discountType]);

  const grandTotal = Math.max(0, subtotal - discountAmount);
  const itemCount = cart.reduce((a, b) => a + b.quantity, 0);

  // Filtered data
  const filteredProducts = useMemo(() => products.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) || 
    p.sku.toLowerCase().includes(productSearch.toLowerCase())
  ), [products, productSearch]);

  const filteredSuppliers = useMemo(() => suppliers.filter(s => 
    s.name.toLowerCase().includes(supplierSearch.toLowerCase()) || 
    s.phone?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
    s.email?.toLowerCase().includes(supplierSearch.toLowerCase())
  ), [suppliers, supplierSearch]);

  const selectedSupplier = useMemo(() => 
    suppliers.find(s => s.id === selectedSupplierId), 
    [suppliers, selectedSupplierId]
  );

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = () => setIsSupplierDropdownOpen(false);
    if (isSupplierDropdownOpen) {
      document.addEventListener('click', handleClick);
      return () => document.removeEventListener('click', handleClick);
    }
  }, [isSupplierDropdownOpen]);

  // Cart functions
  const addToCart = useCallback((product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        const newQty = existing.quantity + 1;
        return prev.map(item => item.productId === product.id ? { 
          ...item, 
          quantity: newQty, 
          totalPrice: newQty * item.unitPrice 
        } : item);
      }
      return [...prev, { 
        productId: product.id, 
        productName: product.name,
        sku: product.sku,
        quantity: 1, 
        unitPrice: product.purchasePrice, 
        discount: 0,
        totalPrice: product.purchasePrice,
        batchNumber: product.batchNumber,
        expiryDate: product.expiryDate
      }];
    });
  }, []);

  const updateQty = useCallback((productId: string, qty: number) => {
    if (qty <= 0) {
      setCart(prev => prev.filter(i => i.productId !== productId));
    } else {
      setCart(prev => prev.map(i => 
        i.productId === productId ? { ...i, quantity: qty, totalPrice: qty * i.unitPrice } : i
      ));
    }
  }, []);

  const updatePrice = useCallback((productId: string, newPrice: number) => {
    setCart(prev => prev.map(i => 
      i.productId === productId ? { ...i, unitPrice: newPrice, totalPrice: i.quantity * newPrice } : i
    ));
  }, []);

  // Handle save purchase
  const handleSave = useCallback(() => {
    const supplier = suppliers.find(s => s.id === selectedSupplierId);
    onAddPurchase({
      date: new Date(),
      purchaseNumber: `PO-${Date.now()}`,
      supplierId: selectedSupplierId || 'unknown',
      supplierName: supplier?.name || 'Unknown',
      items: cart,
      subtotal: subtotal,
      discount: discountAmount,
      taxAmount: 0,
      shippingCost: 0,
      total: grandTotal,
      paid: paidAmount,
      balance: Math.max(0, grandTotal - paidAmount),
      paymentStatus: paidAmount >= grandTotal ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Pending',
      status: 'Received',
      payments: paidAmount > 0 ? [{
        amount: paidAmount,
        paymentMethod: 'Cash',
        createdAt: new Date()
      }] : []
    });
    // Reset
    setCart([]);
    setPaidAmount(0);
    setDiscountValue(0);
    setSelectedSupplierId('');
    setSupplierSearch('');
    setShowCheckout(false);
    setShowMobileCart(false);
  }, [cart, subtotal, discountAmount, grandTotal, paidAmount, selectedSupplierId, suppliers, onAddPurchase]);

  // Helper functions
  const formatDate = (date: Date | string) => {
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString();
    } catch {
      return 'N/A';
    }
  };

  const formatTime = (date: Date | string) => {
    try {
      const d = new Date(date);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const formatCurrency = (amount: number) => {
    return `${CURRENCY_SYMBOL}${(amount || 0).toFixed(2)}`;
  };

  const getStatusBadge = (purchase: Purchase) => {
    if (purchase.balance > 0) {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-teal-100 text-teal-700">
          <Clock className="w-3 h-3" />
          Due
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
        <CheckCircle className="w-3 h-3" />
        Paid
      </span>
    );
  };

  const confirmDelete = () => {
    if (purchaseToDelete) {
      onDeletePurchase(purchaseToDelete.id);
      setPurchaseToDelete(null);
    }
  };

  // Print functions
  const printPurchase = (purchase: Purchase) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Purchase #${purchase.purchaseNumber || (purchase.id?.slice(0, 8)?.toUpperCase() || 'N/A')}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; background: #fff; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 20px; margin-bottom: 20px; }
          .header h1 { font-size: 24px; font-weight: 900; text-transform: uppercase; }
          .header p { font-size: 12px; color: #666; margin-top: 5px; }
          .info { display: flex; justify-content: space-between; margin-bottom: 20px; }
          .info-box { font-size: 12px; }
          .info-box p { margin: 3px 0; }
          table { width: 100%; border-collapse: collapse; margin: 20px 0; }
          th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
          th { background: #f5f5f5; font-weight: bold; }
          .totals { text-align: right; margin-top: 20px; }
          .totals p { margin: 5px 0; font-size: 14px; }
          .grand-total { font-size: 18px; font-weight: bold; border-top: 2px solid #000; padding-top: 10px; margin-top: 10px; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>Purchase Order</h1>
          <p>#${purchase.purchaseNumber || (purchase.id?.slice(0, 8)?.toUpperCase() || 'N/A')}</p>
        </div>
        <div class="info">
          <div class="info-box">
            <p><strong>Supplier:</strong> ${purchase.supplierName}</p>
            <p><strong>Date:</strong> ${formatDate(purchase.date)}</p>
          </div>
          <div class="info-box" style="text-align: right;">
            <p><strong>Status:</strong> ${purchase.balance > 0 ? 'Due' : 'Paid'}</p>
            <p><strong>Time:</strong> ${formatTime(purchase.date)}</p>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${purchase.items.map(item => `
              <tr>
                <td>${item.productName || item.productId}</td>
                <td>${item.quantity}</td>
                <td>${formatCurrency(item.unitPrice)}</td>
                <td>${formatCurrency(item.totalPrice)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="totals">
          <p>Subtotal: ${formatCurrency(purchase.subtotal)}</p>
          ${purchase.discount > 0 ? `<p>Discount: -${formatCurrency(purchase.discount)}</p>` : ''}
          <p>Paid: ${formatCurrency(purchase.paid)}</p>
          <p>Due: ${formatCurrency(purchase.balance)}</p>
          <p class="grand-total">Total: ${formatCurrency(purchase.total)}</p>
        </div>
        <div class="footer">
          <p>Thank you for your business!</p>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(printContent);
    printWindow.document.close();
    setTimeout(() => printWindow.print(), 250);
  };

  const printPurchaseCompact = (purchase: Purchase) => {
    printCompactMemo({
      type: 'purchase',
      invoiceNumber: purchase.purchaseNumber || purchase.id.slice(0, 8).toUpperCase(),
      date: purchase.date,
      items: purchase.items.map(item => ({
        name: item.productName || 'Item',
        quantity: item.quantity,
        price: item.unitPrice,
        total: item.totalPrice,
      })),
      subtotal: purchase.subtotal,
      discount: purchase.discount,
      total: purchase.total,
      paid: purchase.paid,
      due: purchase.balance,
      paymentMethod: 'Cash',
      paymentStatus: purchase.paymentStatus,
      supplierName: purchase.supplierName,
    });
  };

  // Handle additional payment
  const handleAddPayment = useCallback(() => {
    if (!paymentPurchase || additionalPayment.amount <= 0 || !onUpdatePurchase) return;
    
    const newPayment: PurchasePayment = {
      id: crypto.randomUUID(),
      purchaseId: paymentPurchase.id,
      amount: additionalPayment.amount,
      paymentMethod: additionalPayment.method,
      notes: additionalPayment.notes,
      createdAt: new Date()
    };
    
    const newPaid = paymentPurchase.paid + additionalPayment.amount;
    const newBalance = Math.max(0, paymentPurchase.total - newPaid);
    const newPaymentStatus = newBalance <= 0 ? 'Paid' : newPaid > 0 ? 'Partial' : 'Pending';
    
    const updatedPurchase: Partial<Purchase> = {
      paid: newPaid,
      balance: newBalance,
      paymentStatus: newPaymentStatus,
      payments: [...(paymentPurchase.payments || []), newPayment]
    };
    
    const auditLog: Partial<AuditLog> = {
      entityType: 'Purchase',
      entityId: paymentPurchase.id,
      action: 'update',
      newData: JSON.stringify({ additionalPayment: newPayment }),
      notes: `Payment Added • ${formatCurrency(additionalPayment.amount)} via ${additionalPayment.method}`
    };
    
    onUpdatePurchase(paymentPurchase.id, updatedPurchase, auditLog);
    setPaymentPurchase(null);
    setAdditionalPayment({ amount: 0, method: 'Cash', notes: '' });
  }, [paymentPurchase, additionalPayment, onUpdatePurchase]);

  // Handle return items
  const handleReturnItems = useCallback(() => {
    if (!returnPurchase || !onUpdatePurchase) return;
    
    const itemsToReturn = Object.entries(returnItems)
      .filter(([_, qty]) => qty > 0)
      .map(([productId, quantity]) => ({ productId, quantity }));
    
    if (itemsToReturn.length === 0) return;
    
    const refundAmount = itemsToReturn.reduce((acc, item) => {
      const purchaseItem = returnPurchase.items.find(i => i.productId === item.productId);
      return acc + (purchaseItem ? purchaseItem.unitPrice * item.quantity : 0);
    }, 0);
    
    const auditLog: Partial<AuditLog> = {
      entityType: 'Purchase',
      entityId: returnPurchase.id,
      action: 'return',
      newData: JSON.stringify({ returnedItems: itemsToReturn }),
      notes: `Items Returned • ${itemsToReturn.length} item(s) • Refund: ${formatCurrency(refundAmount)}`
    };
    
    onUpdatePurchase(returnPurchase.id, {}, auditLog);
    setReturnPurchase(null);
    setReturnItems({});
  }, [returnPurchase, returnItems, onUpdatePurchase]);

  // Fetch audit logs
  useEffect(() => {
    const fetchAuditLogs = async () => {
      if (!auditPurchase) {
        setAuditLogs([]);
        return;
      }
      setIsLoadingAudit(true);
      try {
        const res = await fetch(`/api/audit-logs?entityType=Purchase&entityId=${auditPurchase.id}`);
        const logs = await res.json();
        setAuditLogs(Array.isArray(logs) ? logs : []);
      } catch (error) {
        console.error('Failed to fetch audit logs:', error);
        setAuditLogs([]);
      } finally {
        setIsLoadingAudit(false);
      }
    };
    fetchAuditLogs();
  }, [auditPurchase]);

  // Edit purchase functions
  const editFilteredProducts = useMemo(() => products.filter(p => 
    p.name.toLowerCase().includes(editProductSearch.toLowerCase()) || 
    p.sku.toLowerCase().includes(editProductSearch.toLowerCase())
  ), [products, editProductSearch]);

  const updateEditItem = (productId: string, field: string, value: number) => {
    if (!editingPurchase) return;
    
    const updatedItems = editingPurchase.items.map(item => {
      if (item.productId === productId) {
        const updatedItem = { ...item, [field]: value };
        if (field === 'quantity' || field === 'unitPrice') {
          updatedItem.totalPrice = (updatedItem.quantity || 1) * (updatedItem.unitPrice || 0);
        }
        return updatedItem;
      }
      return item;
    });
    
    const newSubtotal = updatedItems.reduce((acc, item) => acc + (item.totalPrice || 0), 0);
    const newTotal = newSubtotal - (editingPurchase.discount || 0);
    
    setEditingPurchase({
      ...editingPurchase,
      items: updatedItems,
      subtotal: newSubtotal,
      total: newTotal,
      balance: Math.max(0, newTotal - editingPurchase.paid),
    });
  };

  const removeEditItem = (productId: string) => {
    if (!editingPurchase) return;
    
    const updatedItems = editingPurchase.items.filter(item => item.productId !== productId);
    const newSubtotal = updatedItems.reduce((acc, item) => acc + (item.totalPrice || 0), 0);
    const newTotal = newSubtotal - (editingPurchase.discount || 0);
    
    setEditingPurchase({
      ...editingPurchase,
      items: updatedItems,
      subtotal: newSubtotal,
      total: newTotal,
      balance: Math.max(0, newTotal - editingPurchase.paid),
    });
  };

  const addProductToEdit = (product: Product) => {
    if (!editingPurchase) return;
    
    const existingItem = editingPurchase.items.find(item => item.productId === product.id);
    
    if (existingItem) {
      updateEditItem(product.id, 'quantity', (existingItem.quantity || 0) + 1);
    } else {
      const newItem: PurchaseItem = {
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        quantity: 1,
        unitPrice: product.purchasePrice,
        discount: 0,
        totalPrice: product.purchasePrice,
      };
      
      const updatedItems = [...editingPurchase.items, newItem];
      const newSubtotal = updatedItems.reduce((acc, item) => acc + (item.totalPrice || 0), 0);
      const newTotal = newSubtotal - (editingPurchase.discount || 0);
      
      setEditingPurchase({
        ...editingPurchase,
        items: updatedItems,
        subtotal: newSubtotal,
        total: newTotal,
        balance: Math.max(0, newTotal - editingPurchase.paid),
      });
    }
    
    setEditProductSearch('');
    setEditShowProductSearch(false);
  };

  // QR Scanner lookup function
  const handleQRScannerLookup = useCallback(() => {
    if (!scannerInput.trim()) return;
    
    const foundProduct = products.find(
      (p) => p.sku.toLowerCase() === scannerInput.trim().toLowerCase() ||
              (p.barcode && p.barcode.toLowerCase() === scannerInput.trim().toLowerCase())
    );
    
    if (foundProduct) {
      // Product exists - add to cart
      addToCart(foundProduct);
    }
    
    setIsQRScannerOpen(false);
    setScannerInput('');
  }, [scannerInput, products, addToCart]);

  return (
    <div className="h-full flex flex-col bg-slate-50 overflow-hidden">
      {/* Header */}
      <div className="p-3 sm:p-4 bg-white border-b shrink-0">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">Stock Purchases</h1>
            <p className="text-xs text-slate-500 hidden sm:block">Record inventory from suppliers</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Supplier Selection in Header */}
            <div className="relative hidden md:block">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Select supplier..." 
                className="pl-10 pr-3 py-2.5 bg-slate-50 border rounded-xl text-sm outline-none focus:border-teal-600 w-48"
                value={supplierSearch}
                onFocus={(e) => { e.stopPropagation(); setIsSupplierDropdownOpen(true); }}
                onChange={(e) => { setSupplierSearch(e.target.value); if (selectedSupplierId) setSelectedSupplierId(''); setIsSupplierDropdownOpen(true); }}
                onClick={(e) => e.stopPropagation()}
              />
              {isSupplierDropdownOpen && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border rounded-xl shadow-xl z-[100] max-h-48 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  {filteredSuppliers.slice(0, 6).map(s => (
                    <button key={s.id} onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(s.id); setSupplierSearch(s.name); setIsSupplierDropdownOpen(false); }} className="w-full p-3 text-left hover:bg-teal-50 border-b last:border-b-0 flex items-center gap-2">
                      <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-teal-600" />
                      </div>
                      <div>
                        <p className="font-medium text-sm">{s.name}</p>
                        <p className="text-xs text-slate-400">{s.phone || 'No phone'}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Product Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input 
                type="text" 
                placeholder="Search products..." 
                className="pl-10 pr-4 py-2.5 bg-slate-50 rounded-xl border text-sm outline-none focus:border-teal-600 w-40 sm:w-56"
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
              />
            </div>
            {/* QR Scanner Button */}
            <button
              onClick={() => setIsQRScannerOpen(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-violet-500 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:from-violet-600 hover:to-purple-700 transition-all"
            >
              <Scan className="w-4 h-4" />
              <span className="hidden sm:inline">Scan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content - Products Grid */}
      <div className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
        {filteredProducts.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center">
            <Package className="w-16 h-16 text-slate-200" />
            <p className="font-medium text-slate-400 mt-4">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3">
            {filteredProducts.map(product => {
              const inCart = cart.find(i => i.productId === product.id);
              return (
                <div key={product.id} className={`relative bg-white p-3 sm:p-4 rounded-2xl border-2 transition-all flex flex-col justify-between h-36 sm:h-40 ${inCart ? 'border-teal-600 shadow-md bg-teal-50/50' : 'border-slate-100 hover:border-teal-200 hover:shadow-lg'}`}>
                  <div className="min-w-0">
                    <h4 className="font-bold text-slate-800 text-xs sm:text-sm line-clamp-2 leading-tight">{product.name}</h4>
                    <p className="text-sm font-bold text-teal-600 mt-1">{formatCurrency(product.purchasePrice)}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">SKU: {product.sku}</p>
                  </div>
                  <div className="mt-auto">
                    {inCart ? (
                      <div className="flex items-center justify-between bg-white rounded-xl p-1 shadow-sm border">
                        <button onClick={() => updateQty(product.id, inCart.quantity - 1)} className="w-8 h-8 flex items-center justify-center bg-slate-100 text-slate-600 rounded-lg font-bold active:scale-90">−</button>
                        <span className="text-sm font-bold text-teal-600">{inCart.quantity}</span>
                        <button onClick={() => updateQty(product.id, inCart.quantity + 1)} className="w-8 h-8 flex items-center justify-center bg-teal-600 text-white rounded-lg font-bold active:scale-90">+</button>
                      </div>
                    ) : (
                      <button onClick={() => addToCart(product)} className="w-full py-2.5 sm:py-3 bg-slate-100 hover:bg-teal-600 text-slate-500 hover:text-white rounded-xl flex items-center justify-center transition-all active:scale-95">
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {inCart && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-teal-600 text-white rounded-full flex items-center justify-center text-xs font-bold">{inCart.quantity}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Cart Sidebar */}
      <div className="hidden lg:flex fixed right-0 top-0 bottom-0 w-[380px] xl:w-[420px] border-l border-slate-200 flex-col bg-white shadow-xl z-40" style={{ top: 'auto', bottom: 0, height: 'auto', maxHeight: '100vh' }}>
        {/* Supplier Section */}
        <div className="p-3 border-b bg-slate-50 shrink-0 relative">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text" 
                placeholder="Select supplier..." 
                className="w-full pl-9 pr-3 py-2.5 bg-white border rounded-xl text-sm outline-none focus:border-teal-600"
                value={supplierSearch}
                onFocus={(e) => { e.stopPropagation(); setIsSupplierDropdownOpen(true); }}
                onChange={(e) => { setSupplierSearch(e.target.value); if (selectedSupplierId) setSelectedSupplierId(''); setIsSupplierDropdownOpen(true); }}
                onClick={(e) => e.stopPropagation()}
              />
              {selectedSupplier && (
                <button onClick={() => { setSelectedSupplierId(''); setSupplierSearch(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          </div>
          {isSupplierDropdownOpen && filteredSuppliers.length > 0 && (
            <div className="absolute top-full left-3 right-3 mt-1 bg-white border rounded-xl shadow-xl z-[100] max-h-48 overflow-y-auto">
              {filteredSuppliers.slice(0, 6).map(s => (
                <button key={s.id} onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(s.id); setSupplierSearch(s.name); setIsSupplierDropdownOpen(false); }} className="w-full p-3 text-left hover:bg-teal-50 border-b last:border-b-0">
                  <p className="font-medium text-sm">{s.name}</p>
                  <p className="text-xs text-slate-400">{s.phone || 'No phone'}</p>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto bg-slate-50/50 p-2 space-y-1 max-h-64">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-12">
              <Truck className="w-12 h-12 text-slate-300 mb-3" />
              <p className="font-medium text-slate-400">Cart is empty</p>
              <p className="text-slate-300 text-xs mt-1">Tap products to add</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.productId} className="flex items-center gap-2 p-3 bg-white rounded-xl border border-slate-100">
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate text-slate-800 text-sm">{item.productName}</p>
                  <p className="text-xs text-slate-400">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center rounded-lg font-bold text-sm bg-slate-100 text-slate-600 hover:bg-slate-200 transition">−</button>
                  <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                  <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 bg-teal-600 text-white flex items-center justify-center rounded-lg font-bold text-sm hover:bg-teal-700 transition">+</button>
                </div>
                <p className="font-bold w-14 text-right text-sm">{formatCurrency(item.totalPrice)}</p>
                <button onClick={() => updateQty(item.productId, 0)} className="p-1 rounded text-slate-300 hover:text-red-500 hover:bg-red-50 transition">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>

        {/* Totals Section */}
        <div className="shrink-0 bg-white border-t">
          <div className="px-3 py-2 bg-teal-600 text-white flex items-center justify-between">
            <span className="text-teal-100 text-xs">Items: <b className="text-white">{itemCount}</b></span>
            <span className="text-xl font-black">{formatCurrency(grandTotal)}</span>
          </div>
          <div className="px-3 py-2 bg-slate-50 flex items-center gap-2">
            <span className="text-xs text-slate-500">Disc:</span>
            <div className="flex bg-slate-200 rounded text-xs">
              <button onClick={() => setDiscountType('fixed')} className={`px-2 py-1 rounded-l transition ${discountType === 'fixed' ? 'bg-white text-teal-600 font-bold shadow' : 'text-slate-400'}`}>{CURRENCY_SYMBOL}</button>
              <button onClick={() => setDiscountType('percent')} className={`px-2 py-1 rounded-r transition ${discountType === 'percent' ? 'bg-white text-teal-600 font-bold shadow' : 'text-slate-400'}`}>%</button>
            </div>
            <input type="number" placeholder="0" className="w-14 p-1.5 bg-white border rounded text-center text-sm font-bold outline-none focus:border-teal-600" value={discountValue || ''} onChange={(e) => setDiscountValue(discountType === 'percent' ? Math.min(100, Number(e.target.value)) : Number(e.target.value))} />
            {discountAmount > 0 && <span className="text-xs text-green-600 font-medium">-{formatCurrency(discountAmount)}</span>}
          </div>
          <div className="p-2">
            <button onClick={() => setShowCheckout(true)} disabled={cart.length === 0} className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-xl text-sm disabled:bg-slate-200 disabled:text-slate-400 transition-all active:scale-[0.98]">
              <Truck className="w-4 h-4 inline mr-2" /> Checkout Purchase
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <div className="lg:hidden bg-white border-t p-3 shrink-0 safe-area-pb">
        <div className="flex items-center justify-between">
          <button onClick={() => setShowMobileCart(true)} className="flex items-center gap-3 active:scale-95 transition">
            <div className="relative">
              <ShoppingCart className="w-6 h-6 text-slate-600" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 bg-teal-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">{itemCount}</span>
              )}
            </div>
            <div className="text-left">
              <p className="text-xs text-slate-500">{itemCount} items</p>
              <p className="font-bold">{formatCurrency(grandTotal)}</p>
            </div>
          </button>
          <button onClick={() => setShowCheckout(true)} disabled={cart.length === 0} className="px-6 py-3 bg-teal-600 text-white font-bold rounded-xl disabled:opacity-50 disabled:bg-slate-300 transition-all active:scale-95">
            Checkout <ChevronRight className="w-4 h-4 inline" />
          </button>
        </div>
      </div>

      {/* Mobile Cart Modal */}
      {showMobileCart && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowMobileCart(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white flex flex-col shadow-2xl animate-slide-in-right">
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between shrink-0 bg-slate-50">
              <h2 className="text-lg font-bold">Purchase Cart</h2>
              <button onClick={() => setShowMobileCart(false)} className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-full flex items-center justify-center transition">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Supplier Section */}
            <div className="p-3 border-b bg-slate-50 shrink-0 relative">
              <div className="flex items-center gap-2">
                <div className="flex-1 relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Select supplier..." 
                    className="w-full pl-9 pr-3 py-3 bg-white border rounded-xl text-sm" 
                    value={supplierSearch} 
                    onChange={(e) => { setSupplierSearch(e.target.value); setIsSupplierDropdownOpen(true); }} 
                  />
                  {selectedSupplier && (
                    <button onClick={() => { setSelectedSupplierId(''); setSupplierSearch(''); }} className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>
              {isSupplierDropdownOpen && filteredSuppliers.length > 0 && (
                <div className="absolute top-full left-3 right-3 mt-1 bg-white border rounded-xl shadow-xl z-[100] max-h-48 overflow-y-auto">
                  {filteredSuppliers.slice(0, 6).map(s => (
                    <button key={s.id} onClick={() => { setSelectedSupplierId(s.id); setSupplierSearch(s.name); setIsSupplierDropdownOpen(false); }} className="w-full p-3 text-left hover:bg-teal-50 border-b last:border-b-0">
                      <p className="font-medium text-sm">{s.name}</p>
                      <p className="text-xs text-slate-400">{s.phone || 'No phone'}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto bg-slate-50/50 p-3 space-y-2">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full py-12">
                  <Truck className="w-16 h-16 text-slate-300 mb-4" />
                  <p className="font-medium text-slate-400">Cart is empty</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item.productId} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate text-slate-800">{item.productName}</p>
                      <p className="text-sm text-slate-400">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-9 h-9 flex items-center justify-center rounded-lg font-bold bg-slate-100 text-slate-600 active:scale-90">−</button>
                      <span className="w-8 text-center font-bold">{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-9 h-9 bg-teal-600 text-white flex items-center justify-center rounded-lg font-bold active:scale-90">+</button>
                    </div>
                    <p className="font-bold w-16 text-right">{formatCurrency(item.totalPrice)}</p>
                    <button onClick={() => updateQty(item.productId, 0)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
            
            {/* Totals */}
            <div className="shrink-0 bg-white border-t p-4 safe-area-pb">
              {/* Discount */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-slate-500 font-medium">Discount:</span>
                <div className="flex bg-slate-200 rounded-lg text-xs overflow-hidden">
                  <button onClick={() => setDiscountType('fixed')} className={`px-3 py-1.5 transition ${discountType === 'fixed' ? 'bg-white text-teal-600 font-bold shadow' : 'text-slate-400'}`}>{CURRENCY_SYMBOL}</button>
                  <button onClick={() => setDiscountType('percent')} className={`px-3 py-1.5 transition ${discountType === 'percent' ? 'bg-white text-teal-600 font-bold shadow' : 'text-slate-400'}`}>%</button>
                </div>
                <input type="number" placeholder="0" className="flex-1 p-2 bg-slate-50 border rounded-lg text-center font-bold" value={discountValue || ''} onChange={(e) => setDiscountValue(discountType === 'percent' ? Math.min(100, Number(e.target.value)) : Number(e.target.value))} />
              </div>
              
              <div className="flex justify-between mb-4 text-lg">
                <span className="font-bold text-slate-600">Total:</span>
                <span className="font-bold text-teal-600 text-xl">{formatCurrency(grandTotal)}</span>
              </div>
              <button onClick={() => { setShowMobileCart(false); setShowCheckout(true); }} disabled={cart.length === 0} className="w-full py-4 bg-teal-600 text-white font-bold rounded-xl disabled:opacity-50 active:scale-[0.98] transition">
                Proceed to Checkout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Checkout Slide-over */}
      {showCheckout && (
        <div className="hidden lg:flex fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowCheckout(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-md bg-white flex flex-col shadow-2xl animate-slide-in-right">
            {/* Header */}
            <div className="p-4 border-b flex items-center justify-between shrink-0 bg-slate-50">
              <h2 className="text-xl font-bold">Purchase Checkout</h2>
              <button onClick={() => setShowCheckout(false)} className="w-10 h-10 bg-slate-200 hover:bg-slate-300 rounded-full flex items-center justify-center transition">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto">
              {/* Supplier Selection */}
              <div className="p-4 border-b bg-slate-50 relative">
                <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Supplier</p>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search or select supplier..." 
                    className="w-full pl-10 pr-10 py-3 bg-white border-2 rounded-xl text-sm outline-none focus:border-teal-600 transition-all"
                    value={supplierSearch}
                    onFocus={(e) => { e.stopPropagation(); setIsSupplierDropdownOpen(true); }}
                    onChange={(e) => { setSupplierSearch(e.target.value); if (selectedSupplierId) setSelectedSupplierId(''); setIsSupplierDropdownOpen(true); }}
                    onClick={(e) => e.stopPropagation()}
                  />
                  {selectedSupplier && (
                    <button onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(''); setSupplierSearch(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center transition">
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                {/* Dropdown */}
                {isSupplierDropdownOpen && (
                  <div className="absolute top-full left-4 right-4 mt-1 bg-white border-2 rounded-xl shadow-2xl z-[100] max-h-60 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                    {filteredSuppliers.length > 0 ? (
                      filteredSuppliers.slice(0, 8).map(s => (
                        <button key={s.id} onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(s.id); setSupplierSearch(s.name); setIsSupplierDropdownOpen(false); }} className={`w-full p-3 text-left hover:bg-teal-50 border-b last:border-b-0 transition flex items-center gap-3 ${selectedSupplierId === s.id ? 'bg-teal-50' : ''}`}>
                          <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                            <Building2 className="w-5 h-5 text-teal-600" />
                          </div>
                          <div className="flex-1">
                            <p className="font-bold text-sm text-slate-800">{s.name}</p>
                            <p className="text-xs text-slate-400">{s.phone || 'No phone'}</p>
                          </div>
                          {selectedSupplierId === s.id && <Check className="w-5 h-5 text-green-600" />}
                        </button>
                      ))
                    ) : (
                      <div className="p-4 text-center text-slate-400 text-sm">No suppliers found</div>
                    )}
                    <button onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(''); setSupplierSearch(''); setIsSupplierDropdownOpen(false); }} className="w-full p-3 text-left bg-slate-50 hover:bg-slate-100 border-t flex items-center gap-3 transition">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                        <UserCircle className="w-5 h-5 text-slate-500" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-slate-600">No Supplier</p>
                        <p className="text-xs text-slate-400">Skip selection</p>
                      </div>
                    </button>
                  </div>
                )}
                {/* Selected Supplier Info */}
                {selectedSupplier && !isSupplierDropdownOpen && (
                  <div className="mt-3 p-3 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-xl border border-teal-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-teal-600 rounded-full flex items-center justify-center">
                        <Building2 className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <p className="font-bold text-slate-800">{selectedSupplier.name}</p>
                        <p className="text-sm text-slate-500">{selectedSupplier.phone || selectedSupplier.email || 'No contact'}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Items with Price Edit */}
              <div className="p-4">
                <h3 className="font-bold text-sm text-slate-500 uppercase mb-3">Items ({itemCount})</h3>
                <div className="space-y-2">
                  {cart.map(item => (
                    <div key={item.productId} className="bg-gradient-to-r from-slate-50 to-white p-3 rounded-xl border border-slate-100 hover:shadow-md transition-all">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-semibold text-sm text-slate-800">{item.productName}</p>
                        <p className="font-bold text-teal-600">{formatCurrency(item.totalPrice)}</p>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        {/* Price Edit */}
                        <div className="flex items-center gap-1">
                          {editingPriceId === item.productId ? (
                            <div className="flex items-center gap-1">
                              <span className="text-xs text-slate-400">{CURRENCY_SYMBOL}</span>
                              <input type="number" value={tempPrice} onChange={(e) => setTempPrice(e.target.value)} className="w-20 h-7 text-center border-2 border-teal-600 rounded-lg font-bold text-sm focus:outline-none" autoFocus />
                              <button onClick={() => { updatePrice(item.productId, parseFloat(tempPrice) || 0); setEditingPriceId(null); }} className="w-7 h-7 bg-green-500 text-white rounded-lg flex items-center justify-center"><Check className="w-3 h-3" /></button>
                              <button onClick={() => setEditingPriceId(null)} className="w-7 h-7 bg-red-100 text-red-500 rounded-lg flex items-center justify-center"><X className="w-3 h-3" /></button>
                            </div>
                          ) : (
                            <button onClick={() => { setEditingPriceId(item.productId); setTempPrice(String(item.unitPrice)); }} className="flex items-center gap-1 px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-teal-600 rounded-lg text-xs font-medium transition">
                              <Pencil className="w-3 h-3" />
                              {formatCurrency(item.unitPrice)}
                            </button>
                          )}
                        </div>
                        {/* Quantity */}
                        <div className="flex items-center gap-1">
                          <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 bg-slate-200 hover:bg-red-100 hover:text-red-600 rounded-lg flex items-center justify-center transition"><Minus className="w-3 h-3" /></button>
                          <input type="number" value={item.quantity} onChange={(e) => updateQty(item.productId, parseInt(e.target.value) || 0)} className="w-10 h-7 text-center border rounded-lg font-bold text-sm focus:border-teal-600 outline-none" />
                          <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 bg-teal-600 text-white rounded-lg flex items-center justify-center hover:bg-teal-700 transition"><Plus className="w-3 h-3" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Discount */}
              <div className="px-4 pb-4">
                <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-xl border">
                  <p className="text-xs font-bold text-slate-500 uppercase mb-3">Discount</p>
                  <div className="flex items-center gap-2 mb-3">
                    <button onClick={() => setDiscountType('fixed')} className={`flex-1 py-2.5 rounded-lg font-bold transition text-sm ${discountType === 'fixed' ? 'bg-teal-600 text-white shadow-lg' : 'bg-white border hover:bg-slate-50'}`}>{CURRENCY_SYMBOL} Fixed</button>
                    <button onClick={() => setDiscountType('percent')} className={`flex-1 py-2.5 rounded-lg font-bold transition text-sm ${discountType === 'percent' ? 'bg-teal-600 text-white shadow-lg' : 'bg-white border hover:bg-slate-50'}`}>% Percent</button>
                  </div>
                  {discountType === 'fixed' ? (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY_SYMBOL}</span>
                      <input type="number" value={discountValue || ''} onChange={(e) => setDiscountValue(Number(e.target.value))} placeholder="0.00" className="w-full p-3 pl-8 border-2 rounded-xl font-bold text-lg focus:border-teal-600 outline-none" />
                    </div>
                  ) : (
                    <div className="relative">
                      <input type="number" value={discountValue || ''} onChange={(e) => setDiscountValue(Math.min(100, Number(e.target.value)))} placeholder="0" max="100" className="w-full p-3 pr-8 border-2 rounded-xl font-bold text-lg focus:border-teal-600 outline-none" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Payment Section */}
            <div className="shrink-0 bg-white border-t-4 border-slate-100">
              {/* Animated Total Banner */}
              <div className="relative overflow-hidden cursor-pointer group" onClick={() => setPaidAmount(grandTotal)}>
                <div className="absolute inset-0 bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 animate-gradient-x"></div>
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/10 transition-colors"></div>
                <div className="relative p-5 text-white text-center">
                  <p className="text-white/80 text-xs font-medium uppercase tracking-wider">Grand Total</p>
                  <p className="text-4xl font-black mt-1 drop-shadow-lg group-hover:scale-105 transition-transform">{formatCurrency(grandTotal)}</p>
                  {discountAmount > 0 && (
                    <div className="mt-2 flex items-center justify-center gap-2">
                      <span className="bg-white/20 px-2 py-0.5 rounded text-xs line-through">{formatCurrency(subtotal)}</span>
                      <span className="bg-green-400/30 text-green-100 px-2 py-0.5 rounded-full text-xs font-bold">Save {formatCurrency(discountAmount)}</span>
                    </div>
                  )}
                  <p className="text-white/60 text-xs mt-2 opacity-0 group-hover:opacity-100 transition-opacity">👆 Click to set as paid amount</p>
                </div>
              </div>
              
              {/* Payment Area */}
              <div className="p-4 bg-slate-50">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                      <Banknote className="w-4 h-4 text-green-600" />
                      Amount Paid
                    </label>
                    {paidAmount > 0 && paidAmount < grandTotal && (
                      <span className="text-xs text-teal-600 font-bold animate-pulse">Due: {formatCurrency(grandTotal - paidAmount)}</span>
                    )}
                  </div>
                  <div className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${paidAmount >= grandTotal && paidAmount > 0 ? 'ring-4 ring-green-400/50' : paidAmount > 0 ? 'ring-4 ring-teal-400/50' : ''}`}>
                    <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center border-r">
                      <span className="text-xl font-black text-slate-500">{CURRENCY_SYMBOL}</span>
                    </div>
                    <input type="number" value={paidAmount || ''} onChange={(e) => setPaidAmount(Number(e.target.value))} placeholder="0" className="w-full p-4 pl-20 pr-4 bg-white border-2 border-slate-200 text-3xl font-black text-slate-800 outline-none focus:border-teal-600 placeholder:text-slate-300" />
                    {paidAmount >= grandTotal && paidAmount > 0 && (
                      <div className="absolute right-4 top-1/2 -translate-y-1/2">
                        <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center animate-bounce-in">
                          <Check className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Payment Status */}
                {paidAmount > 0 && (
                  <div className={`mb-4 p-4 rounded-xl transition-all duration-500 ${paidAmount >= grandTotal ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300' : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-teal-300'}`}>
                    <div className="flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${paidAmount >= grandTotal ? 'bg-green-500' : 'bg-emerald-500 animate-pulse'}`}>
                        {paidAmount >= grandTotal ? <Check className="w-6 h-6 text-white" /> : <CreditCard className="w-6 h-6 text-white" />}
                      </div>
                      <div>
                        <p className={`font-bold ${paidAmount >= grandTotal ? 'text-green-700' : 'text-teal-700'}`}>
                          {paidAmount >= grandTotal ? 'Payment Complete!' : 'Partial Payment'}
                        </p>
                        {paidAmount > grandTotal && <p className="text-sm text-green-600">Change: <span className="font-bold">{formatCurrency(paidAmount - grandTotal)}</span></p>}
                        {paidAmount < grandTotal && <p className="text-sm text-teal-600">Remaining: <span className="font-bold">{formatCurrency(grandTotal - paidAmount)}</span></p>}
                      </div>
                    </div>
                  </div>
                )}
                
                {/* Complete Button */}
                <button onClick={handleSave} disabled={cart.length === 0} className="w-full relative overflow-hidden py-4 bg-gradient-to-r from-teal-600 to-emerald-500 text-white font-bold rounded-xl disabled:from-slate-300 disabled:to-slate-400 text-lg transition-all hover:shadow-xl hover:shadow-teal-600/30 active:scale-[0.98] group">
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Truck className="w-6 h-6" />
                    Complete Purchase
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Checkout Full Screen */}
      {showCheckout && (
        <div className="lg:hidden fixed inset-0 z-50 bg-white flex flex-col">
          {/* Header */}
          <div className="p-4 border-b flex items-center justify-between shrink-0 bg-slate-50">
            <h2 className="text-xl font-bold">Purchase Checkout</h2>
            <button onClick={() => setShowCheckout(false)} className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {/* Supplier Selection */}
            <div className="p-4 border-b bg-slate-50 relative">
              <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Supplier</p>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                <input type="text" placeholder="Search or select supplier..." className="w-full pl-10 pr-10 py-3.5 bg-white border-2 rounded-xl text-base outline-none focus:border-teal-600 transition-all" value={supplierSearch} onFocus={(e) => { e.stopPropagation(); setIsSupplierDropdownOpen(true); }} onChange={(e) => { setSupplierSearch(e.target.value); if (selectedSupplierId) setSelectedSupplierId(''); setIsSupplierDropdownOpen(true); }} onClick={(e) => e.stopPropagation()} />
                {selectedSupplier && <button onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(''); setSupplierSearch(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-red-100 hover:bg-red-200 text-red-600 rounded-full flex items-center justify-center transition active:scale-90"><X className="w-4 h-4" /></button>}
              </div>
              {isSupplierDropdownOpen && (
                <div className="absolute top-full left-4 right-4 mt-1 bg-white border-2 rounded-2xl shadow-2xl z-[100] max-h-72 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
                  {filteredSuppliers.length > 0 ? (
                    filteredSuppliers.slice(0, 8).map(s => (
                      <button key={s.id} onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(s.id); setSupplierSearch(s.name); setIsSupplierDropdownOpen(false); }} className={`w-full p-4 text-left hover:bg-teal-50 border-b last:border-b-0 transition flex items-center gap-3 active:bg-teal-100 ${selectedSupplierId === s.id ? 'bg-teal-50' : ''}`}>
                        <div className="w-12 h-12 bg-teal-100 rounded-full flex items-center justify-center"><Building2 className="w-6 h-6 text-teal-600" /></div>
                        <div className="flex-1">
                          <p className="font-bold text-base text-slate-800">{s.name}</p>
                          <p className="text-sm text-slate-400">{s.phone || 'No phone'}</p>
                        </div>
                        {selectedSupplierId === s.id && <Check className="w-6 h-6 text-green-600" />}
                      </button>
                    ))
                  ) : (
                    <div className="p-6 text-center text-slate-400"><Building2 className="w-12 h-12 mx-auto mb-2 opacity-50" /><p>No suppliers found</p></div>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); setSelectedSupplierId(''); setSupplierSearch(''); setIsSupplierDropdownOpen(false); }} className="w-full p-4 text-left bg-slate-50 hover:bg-slate-100 border-t flex items-center gap-3 transition active:bg-slate-200">
                    <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center"><UserCircle className="w-6 h-6 text-slate-500" /></div>
                    <div>
                      <p className="font-bold text-slate-600">No Supplier</p>
                      <p className="text-sm text-slate-400">Skip selection</p>
                    </div>
                  </button>
                </div>
              )}
              {selectedSupplier && !isSupplierDropdownOpen && (
                <div className="mt-3 p-4 bg-gradient-to-r from-teal-50 to-emerald-50 rounded-2xl border border-teal-100">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 bg-teal-600 rounded-full flex items-center justify-center"><Building2 className="w-7 h-7 text-white" /></div>
                    <div>
                      <p className="font-bold text-lg text-slate-800">{selectedSupplier.name}</p>
                      <p className="text-sm text-slate-500">{selectedSupplier.phone || selectedSupplier.email || 'No contact'}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Items with Price Edit */}
            <div className="p-4">
              <h3 className="font-bold text-sm text-slate-500 uppercase mb-3">Items ({itemCount})</h3>
              <div className="space-y-3">
                {cart.map(item => (
                  <div key={item.productId} className="bg-gradient-to-r from-slate-50 to-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <p className="font-semibold text-base text-slate-800">{item.productName}</p>
                      <p className="font-bold text-lg text-teal-600">{formatCurrency(item.totalPrice)}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {editingPriceId === item.productId ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-slate-400">{CURRENCY_SYMBOL}</span>
                            <input type="number" value={tempPrice} onChange={(e) => setTempPrice(e.target.value)} className="w-24 h-10 text-center border-2 border-teal-600 rounded-xl font-bold text-base focus:outline-none" autoFocus />
                            <button onClick={() => { updatePrice(item.productId, parseFloat(tempPrice) || 0); setEditingPriceId(null); }} className="w-10 h-10 bg-green-500 text-white rounded-xl flex items-center justify-center active:scale-90"><Check className="w-5 h-5" /></button>
                            <button onClick={() => setEditingPriceId(null)} className="w-10 h-10 bg-red-100 text-red-500 rounded-xl flex items-center justify-center active:scale-90"><X className="w-5 h-5" /></button>
                          </div>
                        ) : (
                          <button onClick={() => { setEditingPriceId(item.productId); setTempPrice(String(item.unitPrice)); }} className="flex items-center gap-2 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-teal-600 rounded-xl text-sm font-bold transition active:scale-95">
                            <Pencil className="w-4 h-4" />
                            {formatCurrency(item.unitPrice)} each
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-10 h-10 bg-slate-200 hover:bg-red-100 hover:text-red-600 rounded-xl flex items-center justify-center transition active:scale-90"><Minus className="w-5 h-5" /></button>
                        <input type="number" value={item.quantity} onChange={(e) => updateQty(item.productId, parseInt(e.target.value) || 0)} className="w-14 h-10 text-center border-2 rounded-xl font-bold text-base focus:border-teal-600 outline-none" />
                        <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-10 h-10 bg-teal-600 text-white rounded-xl flex items-center justify-center hover:bg-teal-700 transition active:scale-90"><Plus className="w-5 h-5" /></button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Discount */}
            <div className="px-4 pb-4">
              <div className="bg-gradient-to-br from-slate-50 to-slate-100 p-4 rounded-2xl border">
                <p className="text-xs font-bold text-slate-500 uppercase mb-3">Discount</p>
                <div className="flex items-center gap-2 mb-3">
                  <button onClick={() => setDiscountType('fixed')} className={`flex-1 py-3 rounded-xl font-bold transition ${discountType === 'fixed' ? 'bg-teal-600 text-white shadow-lg' : 'bg-white border'}`}>{CURRENCY_SYMBOL} Fixed</button>
                  <button onClick={() => setDiscountType('percent')} className={`flex-1 py-3 rounded-xl font-bold transition ${discountType === 'percent' ? 'bg-teal-600 text-white shadow-lg' : 'bg-white border'}`}>% Percent</button>
                </div>
                {discountType === 'fixed' ? (
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{CURRENCY_SYMBOL}</span>
                    <input type="number" value={discountValue || ''} onChange={(e) => setDiscountValue(Number(e.target.value))} placeholder="0.00" className="w-full p-4 pl-10 border-2 rounded-xl font-bold text-xl focus:border-teal-600 outline-none" />
                  </div>
                ) : (
                  <div className="relative">
                    <input type="number" value={discountValue || ''} onChange={(e) => setDiscountValue(Math.min(100, Number(e.target.value)))} placeholder="0" max="100" className="w-full p-4 pr-10 border-2 rounded-xl font-bold text-xl focus:border-teal-600 outline-none" />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">%</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Payment Section - Mobile */}
          <div className="shrink-0 bg-white border-t-4 border-slate-100 safe-area-pb">
            {/* Animated Total Banner */}
            <div className="relative overflow-hidden cursor-pointer active:scale-[0.98] transition-transform" onClick={() => setPaidAmount(grandTotal)}>
              <div className="absolute inset-0 bg-gradient-to-r from-teal-600 via-emerald-500 to-teal-600 animate-gradient-x"></div>
              <div className="relative p-5 text-white text-center">
                <p className="text-white/80 text-xs font-medium uppercase tracking-wider">Grand Total</p>
                <p className="text-4xl font-black mt-1 drop-shadow-lg">{formatCurrency(grandTotal)}</p>
                {discountAmount > 0 && (
                  <div className="mt-2 flex items-center justify-center gap-2">
                    <span className="bg-white/20 px-2 py-0.5 rounded text-xs line-through">{formatCurrency(subtotal)}</span>
                    <span className="bg-green-400/30 text-green-100 px-2 py-0.5 rounded-full text-xs font-bold">Save {formatCurrency(discountAmount)}</span>
                  </div>
                )}
                <p className="text-white/60 text-xs mt-2">👆 Tap to set as paid amount</p>
              </div>
            </div>
            
            {/* Payment Area */}
            <div className="p-4 bg-slate-50">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-bold text-slate-600 flex items-center gap-2">
                    <Banknote className="w-4 h-4 text-green-600" />
                    Amount Paid
                  </label>
                  {paidAmount > 0 && paidAmount < grandTotal && (
                    <span className="text-xs text-teal-600 font-bold animate-pulse">Due: {formatCurrency(grandTotal - paidAmount)}</span>
                  )}
                </div>
                <div className={`relative rounded-2xl overflow-hidden transition-all duration-300 ${paidAmount >= grandTotal && paidAmount > 0 ? 'ring-4 ring-green-400/50' : paidAmount > 0 ? 'ring-4 ring-teal-400/50' : ''}`}>
                  <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-b from-slate-100 to-slate-200 flex items-center justify-center border-r">
                    <span className="text-xl font-black text-slate-500">{CURRENCY_SYMBOL}</span>
                  </div>
                  <input type="number" value={paidAmount || ''} onChange={(e) => setPaidAmount(Number(e.target.value))} placeholder="0" className="w-full p-5 pl-20 pr-4 bg-white border-2 border-slate-200 text-3xl font-black text-slate-800 outline-none focus:border-teal-600 placeholder:text-slate-300" />
                  {paidAmount >= grandTotal && paidAmount > 0 && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center animate-bounce-in">
                        <Check className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Payment Status */}
              {paidAmount > 0 && (
                <div className={`mb-4 p-4 rounded-xl transition-all duration-500 ${paidAmount >= grandTotal ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-300' : 'bg-gradient-to-r from-emerald-50 to-teal-50 border-2 border-teal-300'}`}>
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${paidAmount >= grandTotal ? 'bg-green-500' : 'bg-emerald-500 animate-pulse'}`}>
                      {paidAmount >= grandTotal ? <Check className="w-6 h-6 text-white" /> : <CreditCard className="w-6 h-6 text-white" />}
                    </div>
                    <div>
                      <p className={`font-bold text-lg ${paidAmount >= grandTotal ? 'text-green-700' : 'text-teal-700'}`}>
                        {paidAmount >= grandTotal ? 'Payment Complete!' : 'Partial Payment'}
                      </p>
                      {paidAmount > grandTotal && <p className="text-sm text-green-600">Change: <span className="font-bold text-lg">{formatCurrency(paidAmount - grandTotal)}</span></p>}
                      {paidAmount < grandTotal && <p className="text-sm text-teal-600">Remaining: <span className="font-bold text-lg">{formatCurrency(grandTotal - paidAmount)}</span></p>}
                    </div>
                  </div>
                </div>
              )}
              
              {/* Complete Button */}
              <button onClick={handleSave} disabled={cart.length === 0} className="w-full relative overflow-hidden py-5 bg-gradient-to-r from-teal-600 to-emerald-500 text-white font-bold rounded-xl disabled:from-slate-300 disabled:to-slate-400 text-xl transition-all hover:shadow-xl hover:shadow-teal-600/30 active:scale-[0.98] group">
                <span className="relative z-10 flex items-center justify-center gap-2">
                  <Truck className="w-6 h-6" />
                  Complete Purchase
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Purchase History - Expandable Section */}
      <div 
        className={`fixed bottom-0 left-0 right-0 lg:right-[380px] xl:right-[420px] bg-white border-t shadow-lg z-30 transition-all duration-300 ${showCheckout ? 'translate-y-full' : 'translate-y-0'}`}
      >
        {/* Toggle Button */}
        <button
          onClick={() => setShowPurchaseHistory(!showPurchaseHistory)}
          className="w-full p-3 flex items-center justify-between hover:bg-slate-50 transition-colors border-b"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center">
              <History className="w-4 h-4 text-teal-600" />
            </div>
            <div className="text-left">
              <p className="text-sm font-bold text-slate-700">Purchases History</p>
              <p className="text-xs text-slate-500">{purchases.length} purchases • {formatCurrency(purchases.reduce((a, p) => a + p.total, 0))}</p>
            </div>
          </div>
          {showPurchaseHistory ? <ChevronDown className="w-5 h-5 text-slate-400" /> : <ChevronUp className="w-5 h-5 text-slate-400" />}
        </button>
        
        {/* Expanded Content */}
        {showPurchaseHistory && (
          <div className="max-h-[60vh] overflow-y-auto bg-slate-50">
            {purchases.length === 0 ? (
              <div className="p-8 text-center">
                <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">No purchases yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {purchases.slice(0, 20).map((purchase) => {
                  // Parse items if it's a string
                  const purchaseItems = typeof purchase.items === 'string' 
                    ? JSON.parse(purchase.items) 
                    : (purchase.items || []);
                  
                  return (
                    <div key={purchase.id} className="bg-white">
                      {/* Purchase Header */}
                      <div className="p-3 flex items-center justify-between border-b border-slate-100">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-emerald-600 rounded-xl flex items-center justify-center text-white text-xs font-bold">
                            {purchase.supplierName?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800">{purchase.supplierName || 'Unknown'}</p>
                            <p className="text-xs text-slate-500">{formatDate(purchase.date)} • {purchase.purchaseNumber || `PO-${purchase.id?.slice(0, 8)}`}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-teal-600">{formatCurrency(purchase.total)}</p>
                          <p className="text-xs">
                            {purchase.balance > 0 ? (
                              <span className="text-orange-600">Due: {formatCurrency(purchase.balance)}</span>
                            ) : (
                              <span className="text-green-600">Paid</span>
                            )}
                          </p>
                        </div>
                      </div>
                      
                      {/* Purchase Items */}
                      <div className="p-2 space-y-1">
                        {purchaseItems.length === 0 ? (
                          <div className="p-3 text-center text-slate-400 text-sm">No items</div>
                        ) : (
                          purchaseItems.map((item: any, idx: number) => {
                            const product = products.find(p => p.id === item.productId);
                            return (
                              <div key={idx} className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100">
                                {/* Product Image */}
                                <div className="w-12 h-12 rounded-lg overflow-hidden bg-slate-200 flex-shrink-0 flex items-center justify-center border border-slate-200">
                                  {product?.image ? (
                                    <img 
                                      src={product.image} 
                                      alt={item.productName || 'Product'}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <ImageIcon className="w-6 h-6 text-slate-400" />
                                  )}
                                </div>
                                
                                {/* Product Info */}
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-slate-800 text-sm truncate">{item.productName || 'Unknown Item'}</p>
                                  <p className="text-xs text-slate-500">SKU: {item.sku || product?.sku || 'N/A'}</p>
                                </div>
                                
                                {/* Quantity & Unit Badge */}
                                <div className="flex-shrink-0">
                                  <span className="inline-flex items-center px-2 py-1 rounded-lg bg-teal-100 text-teal-700 text-sm font-bold">
                                    {item.quantity}
                                    <span className="text-xs ml-0.5 font-normal">{product?.unit || 'pc'}</span>
                                  </span>
                                </div>
                                
                                {/* Buy Price */}
                                <div className="flex-shrink-0 text-center bg-blue-50 rounded-lg px-2 py-1 min-w-[65px]">
                                  <p className="text-[9px] text-blue-500 uppercase font-bold">Buy</p>
                                  <p className="text-xs font-bold text-blue-700">{formatCurrency(item.unitPrice)}</p>
                                </div>
                                
                                {/* Sell Price */}
                                <div className="flex-shrink-0 text-center bg-green-50 rounded-lg px-2 py-1 min-w-[65px]">
                                  <p className="text-[9px] text-green-500 uppercase font-bold">Sell</p>
                                  <p className="text-xs font-bold text-green-700">{formatCurrency(product?.salePrice || 0)}</p>
                                </div>
                                
                                {/* Total */}
                                <div className="flex-shrink-0 text-right min-w-[60px]">
                                  <p className="text-xs text-slate-400">Total</p>
                                  <p className="font-bold text-slate-800 text-sm">{formatCurrency(item.totalPrice)}</p>
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* QR Scanner Modal */}
      {isQRScannerOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-md rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-slate-100 bg-gradient-to-r from-violet-50 to-purple-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Scan className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">QR/Barcode Scanner</h2>
                    <p className="text-sm text-slate-500">Scan to add product to purchase</p>
                  </div>
                </div>
                <button
                  onClick={() => { setIsQRScannerOpen(false); setScannerInput(''); }}
                  className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-900 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-bold text-slate-600 block mb-2">
                    Enter SKU or Barcode
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Scan or type SKU/barcode..."
                      value={scannerInput}
                      onChange={(e) => setScannerInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleQRScannerLookup();
                        }
                      }}
                      className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-lg font-mono focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none pr-12"
                      autoFocus
                    />
                    <Barcode className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-400" />
                  </div>
                </div>
                
                <p className="text-sm text-slate-500 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  If product exists, it will be added to cart. If not, you&apos;ll need to add it first in Inventory.
                </p>
              </div>
            </div>
            
            <div className="p-4 bg-slate-50 border-t flex gap-3">
              <button
                onClick={() => { setIsQRScannerOpen(false); setScannerInput(''); }}
                className="flex-1 py-3 bg-slate-200 text-slate-700 font-bold rounded-xl hover:bg-slate-300 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleQRScannerLookup}
                disabled={!scannerInput.trim()}
                className="flex-1 py-3 bg-gradient-to-r from-violet-500 to-purple-600 text-white font-bold rounded-xl shadow-lg hover:from-violet-600 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                <Scan className="w-4 h-4" />
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Animation styles */}
      <style jsx>{`
        @keyframes slide-in-right {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in-right {
          animation: slide-in-right 0.3s ease-out;
        }
        .safe-area-pb {
          padding-bottom: max(1rem, env(safe-area-inset-bottom));
        }
        @keyframes gradient-x {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .animate-gradient-x {
          background-size: 200% 200%;
          animation: gradient-x 3s ease infinite;
        }
        @keyframes bounce-in {
          0% { transform: scale(0); }
          50% { transform: scale(1.2); }
          100% { transform: scale(1); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
};

export default Purchases;
