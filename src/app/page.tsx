'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LanguageProvider, useLanguage } from '@/contexts/LanguageContext';
import { View, Product, Customer, Supplier, Sale, Purchase, Expense, AppSettings, User, AuditLog } from '@/types';
import Dashboard from '@/components/dokan/Dashboard';
import POS from '@/components/dokan/POS';
import ScannerPOS from '@/components/dokan/ScannerPOS';
import Inventory from '@/components/dokan/Inventory';
import People from '@/components/dokan/People';
import Accounting from '@/components/dokan/Accounting';
import Reports from '@/components/dokan/Reports';
import Purchases from '@/components/dokan/Purchases';
import SalesHistory from '@/components/dokan/SalesHistory';
import Settings from '@/components/dokan/Settings';
import Login from '@/components/dokan/Login';
import ActivityLogs from '@/components/dokan/ActivityLogs';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  History, 
  ShoppingBag, 
  Users, 
  Truck, 
  Calculator, 
  BarChart3, 
  Settings as SettingsIcon,
  Menu,
  X,
  Scan,
  LogOut,
  User as UserIcon,
  Globe,
  Sparkles,
  ChevronRight,
  Zap,
  Activity
} from 'lucide-react';

function AppContent() {
  const { language, setLanguage, t, isBangla } = useLanguage();
  const [activeView, setActiveView] = useState<View>('dashboard');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  
  // Auth state
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; email: string; role: string; username: string; permissions?: Record<string, boolean> } | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  
  // Data states
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = localStorage.getItem('dokan_user');
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem('dokan_user');
      }
    }
    setIsCheckingAuth(false);
  }, []);

  // Handle login
  const handleLogin = (user: { id: string; name: string; email: string; role: string; username: string; permissions?: Record<string, boolean> }) => {
    setCurrentUser(user);
  };

  // Handle logout
  const handleLogout = () => {
    localStorage.removeItem('dokan_user');
    setCurrentUser(null);
  };

  // Fetch all data on mount
  useEffect(() => {
    fetchData();
  }, []);

  // Function to refresh all data
  const fetchData = useCallback(async () => {
    try {
      await fetch('/api/seed', { method: 'POST' });
      
      const [settingsRes, usersRes, productsRes, customersRes, suppliersRes, salesRes, purchasesRes, expensesRes, categoriesRes] = await Promise.all([
        fetch('/api/settings'),
        fetch('/api/users'),
        fetch('/api/products'),
        fetch('/api/customers'),
        fetch('/api/suppliers'),
        fetch('/api/sales'),
        fetch('/api/purchases'),
        fetch('/api/expenses'),
        fetch('/api/categories'),
      ]);

      const [settingsData, usersData, productsData, customersData, suppliersData, salesData, purchasesData, expensesData, categoriesData] = await Promise.all([
        settingsRes.json(),
        usersRes.json(),
        productsRes.json(),
        customersRes.json(),
        suppliersRes.json(),
        salesRes.json(),
        purchasesRes.json(),
        expensesRes.json(),
        categoriesRes.json(),
      ]);

      setSettings(settingsData || null);
      setUsers(Array.isArray(usersData) ? usersData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
      setCustomers(Array.isArray(customersData) ? customersData : []);
      setSuppliers(Array.isArray(suppliersData) ? suppliersData : []);
      setSales(Array.isArray(salesData) ? salesData : []);
      setPurchases(Array.isArray(purchasesData) ? purchasesData : []);
      setExpenses(Array.isArray(expensesData) ? expensesData : []);
      setCategories(Array.isArray(categoriesData) ? categoriesData.map((c: { name: string }) => c.name) : []);
      
      // Update document title with shop name
      if (settingsData?.shopName) {
        document.title = `${settingsData.shopName} - POS & Inventory`;
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Update document title when settings change
  useEffect(() => {
    if (settings?.shopName) {
      document.title = `${settings.shopName} - POS & Inventory`;
    }
  }, [settings?.shopName]);

  // API handlers
  const handleAddProduct = useCallback(async (product: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    const newProduct = await res.json();
    setProducts(prev => [newProduct, ...prev]);
  }, []);

  const handleUpdateProduct = useCallback(async (id: string, product: Partial<Product>) => {
    await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product),
    });
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...product } : p));
  }, []);

  const handleDeleteProduct = useCallback(async (id: string) => {
    await fetch(`/api/products/${id}`, { method: 'DELETE' });
    setProducts(prev => prev.filter(p => p.id !== id));
  }, []);

  const handleAddCustomer = useCallback(async (customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    });
    const newCustomer = await res.json();
    setCustomers(prev => [newCustomer, ...prev]);
  }, []);

  const handleUpdateCustomer = useCallback(async (id: string, customer: Partial<Customer>) => {
    await fetch(`/api/customers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    });
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...customer } : c));
  }, []);

  const handleDeleteCustomer = useCallback(async (id: string) => {
    await fetch(`/api/customers/${id}`, { method: 'DELETE' });
    setCustomers(prev => prev.filter(c => c.id !== id));
  }, []);

  const handleAddSupplier = useCallback(async (supplier: Omit<Supplier, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/suppliers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(supplier),
    });
    const newSupplier = await res.json();
    setSuppliers(prev => [newSupplier, ...prev]);
  }, []);

  const handleDeleteSupplier = useCallback(async (id: string) => {
    await fetch(`/api/suppliers/${id}`, { method: 'DELETE' });
    setSuppliers(prev => prev.filter(s => s.id !== id));
  }, []);

  const handleAddSale = useCallback(async (sale: Sale) => {
    try {
      const res = await fetch('/api/sales', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sale),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        console.error('Sale creation failed:', errorData);
        alert(`Sale failed: ${errorData.error || 'Unknown error'}`);
        return;
      }
      
      const newSale = await res.json();
      setSales(prev => [newSale, ...prev]);
      
      // Update local products state (stock is already updated in the API)
      setProducts(prev => prev.map(p => {
        const soldItem = sale.items.find(item => item.productId === p.id);
        if (soldItem) {
          return { ...p, stock: Math.max(0, p.stock - soldItem.quantity) };
        }
        return p;
      }));
      
      // Update customer due if applicable
      if (sale.due > 0 && sale.customerId && sale.customerId !== 'walk-in') {
        setCustomers(prev => prev.map(c => {
          if (c.id === sale.customerId) {
            const newDue = c.due + sale.due;
            fetch(`/api/customers/${sale.customerId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ due: newDue }),
            }).catch(err => console.error('Failed to update customer due:', err));
            return { ...c, due: newDue };
          }
          return c;
        }));
      }
      
      setActiveView('dashboard');
    } catch (error) {
      console.error('Sale creation error:', error);
      alert('Failed to create sale. Please try again.');
    }
  }, []);

  const handleDeleteSale = useCallback(async (id: string) => {
    // Find the sale to get its items
    const sale = sales.find(s => s.id === id);
    
    // Delete from database (stock restoration is handled in the API)
    await fetch(`/api/sales/${id}`, { method: 'DELETE' });
    setSales(prev => prev.filter(s => s.id !== id));
    
    // Update local products state
    if (sale) {
      setProducts(prev => prev.map(p => {
        const soldItem = sale.items.find(item => item.productId === p.id);
        if (soldItem) {
          return { ...p, stock: p.stock + soldItem.quantity };
        }
        return p;
      }));
      
      // Update customer due if applicable
      if (sale.due > 0 && sale.customerId !== 'walk-in') {
        setCustomers(prev => prev.map(c => {
          if (c.id === sale.customerId) {
            const newDue = Math.max(0, c.due - sale.due);
            fetch(`/api/customers/${sale.customerId}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ due: newDue }),
            }).catch(err => console.error('Failed to update customer due:', err));
            return { ...c, due: newDue };
          }
          return c;
        }));
      }
    }
  }, [sales]);

  const handleUpdateSale = useCallback(async (id: string, updatedSale: Partial<Sale>) => {
    const oldSale = sales.find(s => s.id === id);
    if (!oldSale) return;

    await fetch(`/api/sales/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedSale),
    });

    setSales(prev => prev.map(s => s.id === id ? { ...s, ...updatedSale } : s));

    if (updatedSale.items) {
      for (const item of oldSale.items) {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          await handleUpdateProduct(item.productId, { stock: product.stock + item.quantity });
        }
      }
      for (const item of updatedSale.items) {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          await handleUpdateProduct(item.productId, { stock: Math.max(0, product.stock - item.quantity) });
        }
      }
    }

    if (updatedSale.due !== undefined && oldSale.customerId !== 'walk-in') {
      const oldDue = oldSale.due || 0;
      const newDue = updatedSale.due || 0;
      const dueDiff = newDue - oldDue;
      
      if (dueDiff !== 0) {
        const customer = customers.find(c => c.id === oldSale.customerId);
        if (customer) {
          await handleUpdateCustomer(oldSale.customerId, { due: Math.max(0, customer.due + dueDiff) });
        }
      }
    }
  }, [sales, products, customers, handleUpdateProduct, handleUpdateCustomer]);

  const handleAddPurchase = useCallback(async (purchase: Omit<Purchase, 'id' | 'createdAt' | 'updatedAt'>) => {
    // Create the purchase record (stock is updated in the API)
    const res = await fetch('/api/purchases', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(purchase),
    });
    const newPurchase = await res.json();
    setPurchases(prev => [newPurchase, ...prev]);
    
    // Update local products state to reflect stock changes
    if (purchase.items && purchase.items.length > 0) {
      setProducts(prev => prev.map(p => {
        const purchasedItem = purchase.items.find(item => item.productId === p.id);
        if (purchasedItem) {
          return { ...p, stock: p.stock + purchasedItem.quantity };
        }
        return p;
      }));
    }
  }, []);

  const handleDeletePurchase = useCallback(async (id: string) => {
    // Find the purchase to get its items
    const purchase = purchases.find(p => p.id === id);
    
    // Delete from database (stock reduction is handled in the API)
    await fetch(`/api/purchases/${id}`, { method: 'DELETE' });
    setPurchases(prev => prev.filter(p => p.id !== id));
    
    // Update local products state
    if (purchase) {
      setProducts(prev => prev.map(p => {
        const purchasedItem = purchase.items.find(item => item.productId === p.id);
        if (purchasedItem) {
          return { ...p, stock: Math.max(0, p.stock - purchasedItem.quantity) };
        }
        return p;
      }));
    }
  }, [purchases]);

  const handleUpdatePurchase = useCallback(async (id: string, purchase: Partial<Purchase>, auditLog?: Partial<AuditLog>) => {
    await fetch('/api/purchases', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...purchase, auditLog }),
    });
    setPurchases(prev => prev.map(p => p.id === id ? { ...p, ...purchase } : p));
  }, []);

  const handleAddExpense = useCallback(async (expense: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/expenses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    const newExpense = await res.json();
    setExpenses(prev => [newExpense, ...prev]);
  }, []);

  const handleUpdateExpense = useCallback(async (id: string, expense: Partial<Expense>) => {
    console.log('handleUpdateExpense called with:', id, expense);
    try {
      const res = await fetch('/api/expenses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...expense }),
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        console.error('Update expense API error:', errorData);
        throw new Error(errorData.details || 'Failed to update expense');
      }
      
      const updatedExpense = await res.json();
      console.log('Update expense response:', updatedExpense);
      
      setExpenses(prev => {
        const newExpenses = prev.map(e => e.id === id ? { ...e, ...updatedExpense } : e);
        console.log('Updated expenses state');
        return newExpenses;
      });
    } catch (error) {
      console.error('Failed to update expense:', error);
      throw error;
    }
  }, []);

  const handleDeleteExpense = useCallback(async (id: string) => {
    await fetch(`/api/expenses?id=${id}`, { method: 'DELETE' });
    setExpenses(prev => prev.filter(e => e.id !== id));
  }, []);

  const handleUpdateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...settings, ...newSettings }),
    });
    const updated = await res.json();
    setSettings(updated);
  }, [settings]);

  // User handlers
  const handleAddUser = useCallback(async (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => {
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    const newUser = await res.json();
    setUsers(prev => [newUser, ...prev]);
  }, []);

  const handleUpdateUser = useCallback(async (id: string, user: Partial<User>) => {
    await fetch(`/api/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...user } : u));
  }, []);

  const handleDeleteUser = useCallback(async (id: string) => {
    await fetch(`/api/users/${id}`, { method: 'DELETE' });
    setUsers(prev => prev.filter(u => u.id !== id));
  }, []);

  // Category handlers
  const handleAddCategory = useCallback(async (category: string) => {
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: category }),
    });
    if (res.ok) {
      setCategories(prev => [...prev, category]);
    }
  }, []);

  const handleDeleteCategory = useCallback(async (category: string) => {
    const res = await fetch(`/api/categories?name=${encodeURIComponent(category)}`, { method: 'DELETE' });
    if (res.ok) {
      setCategories(prev => prev.filter(c => c !== category));
    }
  }, []);

  // Check if user has permission
  const hasPermission = (permission: string): boolean => {
    if (!currentUser) return false;
    if (currentUser.role === 'Admin') return true;
    return currentUser.permissions?.[permission] === true;
  };

  const allNavItems: { view: View; label: string; icon: React.ReactNode; permission?: string; gradient: string }[] = [
    { view: 'dashboard', label: t('common.dashboard'), icon: <LayoutDashboard className="w-5 h-5" />, gradient: 'from-violet-500 to-purple-600' },
    { view: 'pos-scanner', label: t('common.scanner_pos'), icon: <Scan className="w-5 h-5" />, permission: 'pos', gradient: 'from-emerald-500 to-teal-600' },
    { view: 'pos', label: t('common.standard_pos'), icon: <ShoppingCart className="w-5 h-5" />, permission: 'pos', gradient: 'from-blue-500 to-cyan-600' },
    { view: 'inventory', label: t('common.inventory'), icon: <Package className="w-5 h-5" />, permission: 'inventory', gradient: 'from-amber-500 to-orange-600' },
    { view: 'sales', label: t('common.sales_history'), icon: <History className="w-5 h-5" />, permission: 'sales', gradient: 'from-green-500 to-emerald-600' },
    { view: 'purchases', label: t('common.purchases'), icon: <ShoppingBag className="w-5 h-5" />, permission: 'purchases', gradient: 'from-rose-500 to-pink-600' },
    { view: 'customers', label: t('common.customers'), icon: <Users className="w-5 h-5" />, permission: 'customers', gradient: 'from-indigo-500 to-violet-600' },
    { view: 'suppliers', label: t('common.suppliers'), icon: <Truck className="w-5 h-5" />, permission: 'suppliers', gradient: 'from-sky-500 to-blue-600' },
    { view: 'accounting', label: t('common.accounting'), icon: <Calculator className="w-5 h-5" />, permission: 'accounting', gradient: 'from-fuchsia-500 to-pink-600' },
    { view: 'reports', label: t('common.reports'), icon: <BarChart3 className="w-5 h-5" />, permission: 'reports', gradient: 'from-cyan-500 to-teal-600' },
    { view: 'settings', label: t('common.settings'), icon: <SettingsIcon className="w-5 h-5" />, permission: 'settings', gradient: 'from-slate-500 to-gray-600' },
    { view: 'activity-logs', label: 'Activity Logs', icon: <Activity className="w-5 h-5" />, permission: 'settings', gradient: 'from-violet-500 to-purple-600' },
  ];

  const navItems = allNavItems.filter(item => !item.permission || hasPermission(item.permission));

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard': 
        return <Dashboard sales={sales} purchases={purchases} products={products} customers={customers} suppliers={suppliers} expenses={expenses} />;
      case 'inventory': 
        return (
          <Inventory 
            products={products} 
            categories={categories} 
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddCategory={handleAddCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        );
      case 'pos': 
        return <POS products={products} customers={customers} categories={categories} onComplete={handleAddSale} />;
      case 'pos-scanner': 
        return <ScannerPOS products={products} customers={customers} onComplete={handleAddSale} />;
      case 'sales': 
        return (
          <SalesHistory 
            sales={sales} 
            products={products} 
            customers={customers} 
            purchases={purchases}
            suppliers={suppliers}
            onDeleteSale={handleDeleteSale} 
            onUpdateSale={handleUpdateSale} 
            onDeletePurchase={handleDeletePurchase}
            onUpdatePurchase={handleUpdatePurchase}
            settings={settings} 
          />
        );
      case 'purchases': 
        return (
          <Purchases 
            products={products} 
            suppliers={suppliers} 
            purchases={purchases} 
            onAddPurchase={handleAddPurchase}
            onDeletePurchase={handleDeletePurchase}
            onUpdatePurchase={handleUpdatePurchase}
          />
        );
      case 'customers': 
        return (
          <People 
            type="Customer" 
            data={customers} 
            sales={sales}
            products={products}
            onAdd={handleAddCustomer}
            onUpdate={handleUpdateCustomer}
            onDelete={handleDeleteCustomer}
            onUpdateSale={handleUpdateSale}
            settings={settings}
          />
        );
      case 'suppliers': 
        return (
          <People 
            type="Supplier" 
            data={suppliers} 
            sales={sales}
            purchases={purchases}
            products={products}
            onAdd={handleAddSupplier}
            onUpdate={() => {}}
            onDelete={handleDeleteSupplier}
            onUpdateSale={handleUpdateSale}
            settings={settings}
          />
        );
      case 'accounting': 
        return (
          <Accounting 
            expenses={expenses} 
            sales={sales} 
            purchases={purchases} 
            onAddExpense={handleAddExpense}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        );
      case 'reports': 
        return <Reports sales={sales} products={products} expenses={expenses} purchases={purchases} users={users} currentUser={currentUser} onDataRefresh={fetchData} />;
      case 'settings': 
        return (
          <Settings 
            settings={settings} 
            users={users} 
            onUpdateSettings={handleUpdateSettings}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
            currentUserRole={currentUser?.role}
            currentUserPermissions={currentUser?.permissions}
          />
        );
      case 'activity-logs':
        return (
          <ActivityLogs 
            currentUserRole={currentUser?.role}
          />
        );
      default: 
        return <div className="p-6">Not Found</div>;
    }
  };

  if (isCheckingAuth || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-center">
          <div className="relative w-24 h-24 mx-auto mb-8">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 animate-spin-slow"></div>
            <div className="absolute inset-2 rounded-xl bg-slate-900 flex items-center justify-center">
              <Sparkles className="w-10 h-10 text-white animate-pulse" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight mb-2">{t('app.name')}</h1>
          <p className="text-purple-300 font-medium mb-6">{t('app.tagline')}</p>
          <div className="flex items-center justify-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
            <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
          </div>
          <p className="text-slate-400 text-sm mt-4">{t('msg.loading')}</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/20 to-slate-50">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white/90 backdrop-blur-xl border-b border-slate-200/50 flex items-center justify-between px-4 z-50 shadow-sm">
        <button onClick={() => setIsMobileSidebarOpen(true)} className="p-2.5 hover:bg-slate-100 rounded-xl transition-all">
          <Menu className="w-6 h-6 text-slate-700" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-violet-600 to-purple-600 rounded-lg flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">{settings?.shopName || t('app.name')}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition-all flex items-center gap-1.5"
          >
            <Globe className="w-5 h-5 text-slate-600" />
            <span className="text-xs font-bold text-slate-600">{language === 'en' ? 'বাং' : 'EN'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50" onClick={() => setIsMobileSidebarOpen(false)}>
          <aside className="w-80 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white h-full overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="p-6 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                  <Zap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <span className="text-xl font-bold block leading-tight">{settings?.shopName?.split(' ')[0] || t('app.name')}</span>
                  <span className="text-xs text-purple-400 font-medium">{t('app.tagline')}</span>
                </div>
              </div>
              <button onClick={() => setIsMobileSidebarOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            {/* Language Toggle */}
            <div className="px-4 py-3 border-b border-white/10">
              <button 
                onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                className="w-full flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all"
              >
                <div className="flex items-center gap-3">
                  <Globe className="w-5 h-5 text-purple-400" />
                  <span className="font-medium">{language === 'en' ? 'বাংলা' : 'English'}</span>
                </div>
                <div className={`w-10 h-6 rounded-full transition-all ${language === 'bn' ? 'bg-purple-600' : 'bg-slate-600'} relative`}>
                  <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${language === 'bn' ? 'right-1' : 'left-1'}`}></div>
                </div>
              </button>
            </div>
            
            <nav className="p-4 space-y-1.5 overflow-y-auto max-h-[calc(100vh-280px)]">
              {navItems.map((item) => (
                <button 
                  key={item.view} 
                  onClick={() => { setActiveView(item.view); setIsMobileSidebarOpen(false); }} 
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all group ${
                    activeView === item.view 
                      ? `bg-gradient-to-r ${item.gradient} text-white shadow-lg` 
                      : 'hover:bg-white/5 text-slate-300'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                    activeView === item.view ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
                  }`}>
                    {item.icon}
                  </div>
                  <span className="font-semibold text-sm">{item.label}</span>
                  {activeView === item.view && <ChevronRight className="w-4 h-4 ml-auto" />}
                </button>
              ))}
            </nav>
            
            <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10 bg-slate-900/80 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 bg-gradient-to-br from-violet-500 to-pink-500 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg">
                    {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="text-sm font-bold">{currentUser?.name || 'User'}</p>
                    <p className="text-xs text-purple-400">{currentUser?.role || ''}</p>
                  </div>
                </div>
                <button 
                  onClick={() => { handleLogout(); setIsMobileSidebarOpen(false); }}
                  className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className={`hidden lg:flex ${isSidebarCollapsed ? 'w-24' : 'w-72'} bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex-shrink-0 sticky top-0 h-screen transition-all duration-300 ease-in-out border-r border-white/5 flex-col z-50`}>
        <div className={`p-6 flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-4'}`}>
          <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl flex-shrink-0 flex items-center justify-center shadow-xl shadow-purple-500/30 hover:shadow-purple-500/50 transition-all cursor-pointer">
            <Zap className="w-6 h-6 text-white" />
          </div>
          {!isSidebarCollapsed && (
            <div className="overflow-hidden">
              <span className="text-xl font-bold tracking-tight block leading-none">{settings?.shopName?.split(' ')[0] || t('app.name')}</span>
              <span className="text-xs text-purple-400 font-medium uppercase tracking-wider">{t('app.tagline')}</span>
            </div>
          )}
        </div>
        
        {/* Language Toggle */}
        {!isSidebarCollapsed && (
          <div className="px-4 pb-3">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="w-full flex items-center justify-between p-3 bg-white/5 rounded-xl hover:bg-white/10 transition-all group"
            >
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-purple-400" />
                <span className="font-medium text-sm">{language === 'en' ? 'বাংলা' : 'English'}</span>
              </div>
              <div className={`w-10 h-6 rounded-full transition-all ${language === 'bn' ? 'bg-purple-600' : 'bg-slate-600'} relative`}>
                <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all ${language === 'bn' ? 'right-1' : 'left-1'}`}></div>
              </div>
            </button>
          </div>
        )}
        
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto py-2">
          {navItems.map((item) => (
            <button 
              key={item.view} 
              onClick={() => setActiveView(item.view)} 
              className={`w-full flex items-center ${isSidebarCollapsed ? 'justify-center' : 'gap-3'} px-4 py-3.5 rounded-xl transition-all group relative ${
                activeView === item.view 
                  ? `bg-gradient-to-r ${item.gradient} text-white shadow-xl` 
                  : 'hover:bg-white/5 text-slate-300'
              }`}
            >
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                activeView === item.view ? 'bg-white/20' : 'bg-white/5 group-hover:bg-white/10'
              }`}>
                {item.icon}
              </div>
              {!isSidebarCollapsed && (
                <>
                  <span className="font-semibold text-sm whitespace-nowrap">{item.label}</span>
                  {activeView === item.view && <ChevronRight className="w-4 h-4 ml-auto" />}
                </>
              )}
              {isSidebarCollapsed && (
                <div className="absolute left-full ml-3 px-3 py-1.5 bg-slate-800 rounded-lg text-sm font-medium opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all whitespace-nowrap z-50">
                  {item.label}
                </div>
              )}
            </button>
          ))}
        </nav>
        
        {/* User Profile Section */}
        <div className="p-4 border-t border-white/10">
          {!isSidebarCollapsed ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 bg-gradient-to-br from-violet-500 to-pink-500 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg">
                  {currentUser?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-bold truncate">{currentUser?.name || 'User'}</p>
                  <p className="text-xs text-purple-400 truncate">{currentUser?.email || ''}</p>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <button 
              onClick={handleLogout}
              className="w-full p-2.5 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all flex justify-center"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
        
        <button 
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="p-4 text-slate-500 hover:text-white transition-all flex justify-center"
        >
          <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
            {isSidebarCollapsed ? <ChevronRight className="w-5 h-5" /> : <span className="text-sm font-bold">«</span>}
          </div>
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto relative pt-16 lg:pt-0">
        <header className="bg-white/80 backdrop-blur-xl border-b border-slate-200/50 h-20 sticky top-0 z-40 flex items-center justify-between px-6 lg:px-10 hidden lg:flex">
          <div className="flex items-center gap-4">
            <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${navItems.find(n => n.view === activeView)?.gradient || 'from-slate-500 to-gray-600'} flex items-center justify-center shadow-lg`}>
              {navItems.find(n => n.view === activeView)?.icon || <LayoutDashboard className="w-5 h-5 text-white" />}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900 capitalize tracking-tight">
                {navItems.find(n => n.view === activeView)?.label || activeView}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {new Date().toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition-all"
            >
              <Globe className="w-4 h-4 text-slate-600" />
              <span className="text-sm font-bold text-slate-700">{language === 'en' ? 'বাংলা' : 'English'}</span>
            </button>
          </div>
        </header>
        <div className="max-w-[1600px] mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <LanguageProvider>
      <AppContent />
    </LanguageProvider>
  );
}
