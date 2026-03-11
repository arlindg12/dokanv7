'use client';

import React, { useState } from 'react';
import { AppSettings, User } from '@/types';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  Store, Users, Plus, Edit, Trash2, X, Shield, Eye, EyeOff,
  CheckCircle, UserCheck, UserX, Save, Key, Mail, Phone, AtSign,
  Info, Sparkles, Rocket, Zap, Globe, Database, BarChart3,
  ShoppingCart, Package, Truck, Calculator, CreditCard, Settings as SettingsIcon,
  Crown, Star, Scan, Wallet
} from 'lucide-react';

// Version Information
const VERSION_INFO = {
  name: 'Dokan POS Pro',
  version: 'v6.1.0',
  releaseDate: '2024',
  edition: 'Business Pro',
  features: [
    { name: 'Scanner POS', icon: Scan, desc: 'Barcode scanning with enhanced checkout' },
    { name: 'Standard POS', icon: CreditCard, desc: 'Full-featured point of sale system' },
    { name: 'Enhanced Checkout UI', icon: Wallet, desc: 'Beautiful payment modal design' },
    { name: 'Customer Selection', icon: Users, desc: 'Search dropdown with avatar' },
    { name: 'Item Edit in Checkout', icon: Package, desc: 'Edit quantity & price in checkout' },
    { name: 'BDT Currency', icon: CreditCard, desc: 'Bangladeshi Taka format (৳)' },
    { name: 'Coupon Style Totals', icon: CreditCard, desc: 'Eye-catching discount display' },
    { name: 'Stock Purchases', icon: Truck, desc: 'Supplier purchase management' },
    { name: 'Supplier Search', icon: Users, desc: 'Search & select supplier in purchases' },
    { name: 'Mobile Friendly UI', icon: CreditCard, desc: 'Standard POS style mobile design' },
    { name: 'Smart Amount Buttons', icon: Calculator, desc: 'Quick payment suggestions' },
    { name: 'Inventory Management', icon: Package, desc: 'Stock tracking & product management' },
    { name: 'Sales History', icon: BarChart3, desc: 'Complete sales records & analytics' },
    { name: 'Purchase Management', icon: Truck, desc: 'Supplier purchases & stock updates' },
    { name: 'Customer Management', icon: Users, desc: 'Customer database & due tracking' },
    { name: 'Supplier Management', icon: Truck, desc: 'Supplier database & balance tracking' },
    { name: 'Accounting', icon: Calculator, desc: 'Expense tracking & financial reports' },
    { name: 'Reports & Analytics', icon: BarChart3, desc: 'Business insights & analytics' },
    { name: 'Multi-User System', icon: Shield, desc: 'Role-based access control' },
    { name: 'Bangla/English', icon: Globe, desc: 'Bilingual language support' },
    { name: 'Live Dashboard', icon: Zap, desc: 'Real-time business overview' },
    { name: 'Cloud Database', icon: Database, desc: 'Supabase cloud storage' },
  ]
};

interface Props {
  settings: AppSettings | null;
  users: User[];
  onUpdateSettings: (settings: Partial<AppSettings>) => void;
  onAddUser?: (user: Omit<User, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateUser?: (id: string, user: Partial<User>) => void;
  onDeleteUser?: (id: string) => void;
  currentUserRole?: string;
  currentUserPermissions?: Record<string, boolean>;
}

interface UserFormData {
  name: string;
  username: string;
  email: string;
  phone: string;
  role: 'Admin' | 'Manager' | 'Salesman' | 'Viewer';
  password: string;
  permissions: {
    pos: boolean;
    inventory: boolean;
    sales: boolean;
    purchases: boolean;
    customers: boolean;
    suppliers: boolean;
    accounting: boolean;
    reports: boolean;
    settings: boolean;
    users: boolean;
  };
}

const defaultPermissions = {
  pos: true,
  inventory: true,
  sales: true,
  purchases: false,
  customers: true,
  suppliers: false,
  accounting: false,
  reports: true,
  settings: false,
  users: false,
};

const rolePermissions: Record<string, Partial<typeof defaultPermissions>> = {
  Admin: { pos: true, inventory: true, sales: true, purchases: true, customers: true, suppliers: true, accounting: true, reports: true, settings: true, users: true },
  Manager: { pos: true, inventory: true, sales: true, purchases: true, customers: true, suppliers: true, accounting: true, reports: true, settings: false, users: false },
  Salesman: { pos: true, inventory: false, sales: true, purchases: false, customers: true, suppliers: false, accounting: false, reports: true, settings: false, users: false },
  Viewer: { pos: false, inventory: false, sales: true, purchases: false, customers: false, suppliers: false, accounting: false, reports: true, settings: false, users: false },
};

const Settings: React.FC<Props> = ({ 
  settings, 
  users, 
  onUpdateSettings,
  onAddUser,
  onUpdateUser,
  onDeleteUser,
  currentUserRole,
  currentUserPermissions
}) => {
  const { lang, t } = useLanguage();
  
  // Check if user can manage users
  const canManageUsers = currentUserRole === 'Admin' || currentUserPermissions?.users === true;
  
  const [activeTab, setActiveTab] = useState<'profile' | 'users' | 'about'>('profile');
  const [showUserModal, setShowUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [userForm, setUserForm] = useState<UserFormData>({
    name: '',
    username: '',
    email: '',
    phone: '',
    role: 'Salesman',
    password: '',
    permissions: { ...defaultPermissions },
  });
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const handleProfileUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    onUpdateSettings({
      shopName: fd.get('shopName') as string,
      shopAddress: fd.get('shopAddress') as string,
      shopContact: fd.get('shopContact') as string,
      shopBio: fd.get('shopBio') as string,
      shopServices: fd.get('shopServices') as string,
    });
    alert(lang === 'bn' ? 'শপ প্রোফাইল আপডেট সম্পন্ন হয়েছে' : 'Shop Profile Updated Successfully');
  };

  const openAddUserModal = () => {
    setEditingUser(null);
    setUserForm({
      name: '',
      username: '',
      email: '',
      phone: '',
      role: 'Salesman',
      password: '',
      permissions: { ...rolePermissions.Salesman, ...defaultPermissions },
    });
    setShowUserModal(true);
  };

  const openEditUserModal = (user: User) => {
    setEditingUser(user);
    setUserForm({
      name: user.name,
      username: user.username || '',
      email: user.email || '',
      phone: user.phone || '',
      role: (user.role as 'Admin' | 'Manager' | 'Salesman' | 'Viewer') || 'Salesman',
      password: '',
      permissions: user.permissions || { ...rolePermissions[user.role || 'Salesman'] },
    });
    setShowUserModal(true);
  };

  const handleRoleChange = (role: 'Admin' | 'Manager' | 'Salesman' | 'Viewer') => {
    setUserForm(prev => ({
      ...prev,
      role,
      permissions: { ...defaultPermissions, ...rolePermissions[role] },
    }));
  };

  const handlePermissionChange = (key: keyof typeof defaultPermissions) => {
    setUserForm(prev => ({
      ...prev,
      permissions: {
        ...prev.permissions,
        [key]: !prev.permissions[key],
      },
    }));
  };

  const handleSaveUser = () => {
    if (!userForm.name || !userForm.username) {
      alert(lang === 'bn' ? 'নাম এবং ইউজারনেম প্রয়োজন' : 'Name and Username are required');
      return;
    }

    if (editingUser) {
      // Update existing user
      onUpdateUser?.(editingUser.id, {
        name: userForm.name,
        username: userForm.username,
        email: userForm.email,
        phone: userForm.phone,
        role: userForm.role,
        permissions: userForm.permissions,
      });
    } else {
      // Add new user - include password
      onAddUser?.({
        name: userForm.name,
        username: userForm.username,
        email: userForm.email,
        phone: userForm.phone,
        role: userForm.role,
        password: userForm.password || '123456', // Default password if not provided
        isActive: true,
        permissions: userForm.permissions,
      });
    }
    setShowUserModal(false);
    setEditingUser(null);
  };

  const handleDeleteUser = () => {
    if (userToDelete) {
      onDeleteUser?.(userToDelete.id);
      setUserToDelete(null);
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'Admin': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'Manager': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Salesman': return 'bg-green-100 text-green-700 border-green-200';
      case 'Viewer': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header Tabs */}
      <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('profile')} 
          className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
            activeTab === 'profile' 
              ? 'bg-slate-900 text-white shadow-lg' 
              : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Store className="w-4 h-4" />
          <span className="hidden sm:inline">{lang === 'bn' ? 'শপ প্রোফাইল' : 'Shop Profile'}</span>
          <span className="sm:hidden">Profile</span>
        </button>
        {canManageUsers && (
          <button 
            onClick={() => setActiveTab('users')} 
            className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
              activeTab === 'users' 
                ? 'bg-slate-900 text-white shadow-lg' 
                : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">{lang === 'bn' ? 'ইউজার ম্যানেজমেন্ট' : 'User Management'}</span>
            <span className="sm:hidden">Users</span>
          </button>
        )}
        <button 
          onClick={() => setActiveTab('about')} 
          className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${
            activeTab === 'about' 
              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30' 
              : 'bg-white text-slate-500 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Info className="w-4 h-4" />
          <span className="hidden sm:inline">{lang === 'bn' ? 'সিস্টেম তথ্য' : 'System Info'}</span>
          <span className="sm:hidden">Info</span>
        </button>
      </div>

      {/* Access Denied Message */}
      {!canManageUsers && activeTab === 'users' && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
          <Shield className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-red-700">{lang === 'bn' ? 'অ্যাক্সেস প্রত্যাখ্যাত' : 'Access Denied'}</h3>
          <p className="text-red-600 text-sm mt-2">{lang === 'bn' ? 'আপনার ইউজার ম্যানেজ করার অনুমতি নেই।' : "You don't have permission to manage users."}</p>
          <button 
            onClick={() => setActiveTab('profile')}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-xl font-bold text-sm hover:bg-red-700 transition-all"
          >
            {lang === 'bn' ? 'প্রোফাইলে যান' : 'Go to Profile'}
          </button>
        </div>
      )}

      {/* System Info Tab */}
      {activeTab === 'about' && (
        <div className="space-y-6">
          {/* Version Header Card */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-8 shadow-2xl overflow-hidden relative">
            {/* Animated background */}
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-20 -right-20 w-60 h-60 bg-gradient-to-br from-emerald-500/20 to-teal-500/20 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
            </div>
            
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
              <div className="w-24 h-24 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-3xl flex items-center justify-center shadow-xl shadow-emerald-500/30">
                <span className="text-5xl font-black text-white">D</span>
              </div>
              <div className="text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                  <h2 className="text-3xl font-black text-white tracking-tight">{VERSION_INFO.name}</h2>
                  <span className="px-3 py-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                    <Crown className="w-3 h-3" />
                    PRO
                  </span>
                </div>
                <div className="flex items-center justify-center md:justify-start gap-4 text-slate-400">
                  <span className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    {VERSION_INFO.version}
                  </span>
                  <span>•</span>
                  <span>{VERSION_INFO.edition}</span>
                  <span>•</span>
                  <span>{VERSION_INFO.releaseDate}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Rocket className="w-5 h-5 text-emerald-500" />
                {lang === 'bn' ? 'অন্তর্ভুক্ত ফিচারসমূহ' : 'Included Features'}
              </h3>
              <p className="text-slate-500 text-sm mt-1">{lang === 'bn' ? 'এই ভার্সনে যা যা আছে' : 'Everything included in this version'}</p>
            </div>
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {VERSION_INFO.features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="flex items-start gap-3 p-4 bg-gradient-to-br from-slate-50 to-white rounded-xl border border-slate-100 hover:border-emerald-200 hover:from-emerald-50/50 transition-all group"
                  >
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-teal-100 rounded-xl flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                      <Icon className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{feature.name}</p>
                      <p className="text-slate-500 text-xs mt-0.5">{feature.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tech Stack */}
          <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Zap className="w-5 h-5 text-blue-500" />
                {lang === 'bn' ? 'প্রযুক্তি স্ট্যাক' : 'Technology Stack'}
              </h3>
            </div>
            <div className="p-6 flex flex-wrap gap-3">
              {['Next.js 16', 'TypeScript', 'React 19', 'Tailwind CSS', 'Supabase', 'Recharts', 'Lucide Icons', 'shadcn/ui'].map((tech, index) => (
                <span key={index} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-medium text-sm hover:bg-slate-200 transition-colors">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Shop Profile Tab */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 sm:p-8">
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">{lang === 'bn' ? 'শপ পরিচয়' : 'Shop Identity'}</h3>
            <p className="text-slate-400 text-sm mt-1">{lang === 'bn' ? 'আপনার দোকানের তথ্য কনফিগার করুন' : "Configure your shop's public information"}</p>
          </div>
          <form onSubmit={handleProfileUpdate} className="p-6 sm:p-8 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                  <Store className="w-3 h-3" />
                  {lang === 'bn' ? 'দোকানের নাম' : 'Shop Name'}
                </label>
                <input 
                  name="shopName" 
                  defaultValue={settings?.shopName || ''} 
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold text-slate-900 transition-all" 
                  placeholder={lang === 'bn' ? 'আপনার দোকানের নাম' : 'Your Shop Name'}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                  <Phone className="w-3 h-3" />
                  {lang === 'bn' ? 'যোগাযোগ' : 'Official Contact'}
                </label>
                <input 
                  name="shopContact" 
                  defaultValue={settings?.shopContact || ''} 
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold text-slate-900 transition-all" 
                  placeholder="+880 1234 567890"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">{lang === 'bn' ? 'ঠিকানা' : 'Address'}</label>
              <input 
                name="shopAddress" 
                defaultValue={settings?.shopAddress || ''} 
                className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold text-slate-900 transition-all" 
                placeholder={lang === 'bn' ? '১২৩ ব্যবসা স্ট্রিট, শহর' : '123 Business Street, City'}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">{lang === 'bn' ? 'ট্যাগলাইন' : 'Tagline / Bio'}</label>
                <input 
                  name="shopBio" 
                  defaultValue={settings?.shopBio || ''} 
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold text-slate-900 transition-all" 
                  placeholder={lang === 'bn' ? 'প্রিমিয়াম মানের পণ্য' : 'Premium Quality Products'}
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase text-slate-400 tracking-wider">{lang === 'bn' ? 'সেবাসমূহ' : 'Services'}</label>
                <input 
                  name="shopServices" 
                  defaultValue={settings?.shopServices || ''} 
                  className="w-full p-4 bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-emerald-500 font-bold text-slate-900 transition-all" 
                  placeholder={lang === 'bn' ? 'বিক্রয় - সার্ভিস - রিপেয়ার' : 'Sales - Repair - Service'}
                />
              </div>
            </div>
            <button 
              type="submit" 
              className="flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-2xl uppercase text-xs tracking-widest shadow-lg shadow-emerald-500/25 active:scale-95 transition-all hover:shadow-xl"
            >
              <Save className="w-4 h-4" />
              {lang === 'bn' ? 'সংরক্ষণ করুন' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {/* User Management Tab */}
      {activeTab === 'users' && canManageUsers && (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">{lang === 'bn' ? 'ইউজার ম্যানেজমেন্ট' : 'User Management'}</h3>
              <p className="text-slate-400 text-sm mt-1">{lang === 'bn' ? 'স্টাফ অ্যাকাউন্ট ও পারমিশন ম্যানেজ করুন' : 'Manage staff accounts and permissions'}</p>
            </div>
            <button 
              onClick={openAddUserModal}
              className="flex items-center justify-center gap-2 px-6 py-3 bg-white text-slate-900 font-bold rounded-xl text-xs uppercase tracking-widest hover:bg-slate-100 transition-all"
            >
              <Plus className="w-4 h-4" />
              {lang === 'bn' ? 'ইউজার যোগ করুন' : 'Add User'}
            </button>
          </div>
          
          <div className="p-4 sm:p-6">
            {users.length === 0 ? (
              <div className="text-center py-12">
                <Users className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <p className="text-slate-400 font-medium">{lang === 'bn' ? 'কোনো ইউজার পাওয়া যায়নি' : 'No users found'}</p>
                <p className="text-slate-300 text-sm mt-1">{lang === 'bn' ? 'প্রথম স্টাফ সদস্য যোগ করুন' : 'Add your first staff member'}</p>
              </div>
            ) : (
              <div className="space-y-3">
                {users.map(user => (
                  <div 
                    key={user.id} 
                    className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 bg-slate-50 rounded-2xl border border-slate-100 gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shadow-sm ${
                        user.role === 'Admin' ? 'bg-purple-100 text-purple-600' :
                        user.role === 'Manager' ? 'bg-blue-100 text-blue-600' :
                        user.role === 'Salesman' ? 'bg-green-100 text-green-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {(user.name || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-900">{user.name}</p>
                          {user.isActive === false && (
                            <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">{lang === 'bn' ? 'নিষ্ক্রিয়' : 'Inactive'}</span>
                          )}
                        </div>
                        <p className="text-sm text-slate-400">@{user.username || 'no-username'}</p>
                        {user.email && <p className="text-xs text-slate-400">{user.email}</p>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <span className={`px-3 py-1.5 rounded-lg font-bold text-xs border ${getRoleColor(user.role || 'Salesman')}`}>
                        {user.role || 'Salesman'}
                      </span>
                      <button 
                        onClick={() => openEditUserModal(user)}
                        className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-emerald-600 hover:border-emerald-300 transition-all"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => setUserToDelete(user)}
                        className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-red-600 hover:border-red-300 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* User Modal */}
      {showUserModal && (
        <div className="fixed inset-0 z-[200] flex items-start sm:items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white w-full max-w-2xl shadow-2xl rounded-3xl overflow-hidden my-8">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-white tracking-tight">
                  {editingUser ? (lang === 'bn' ? 'ইউজার সম্পাদনা' : 'Edit User') : (lang === 'bn' ? 'নতুন ইউজার' : 'Add New User')}
                </h3>
                <p className="text-slate-400 text-sm mt-1">
                  {editingUser ? (lang === 'bn' ? 'ইউজার তথ্য ও পারমিশন আপডেট করুন' : 'Update user information and permissions') : (lang === 'bn' ? 'নতুন স্টাফ অ্যাকাউন্ট তৈরি করুন' : 'Create a new staff account')}
                </p>
              </div>
              <button 
                onClick={() => setShowUserModal(false)}
                className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Modal Content */}
            <div className="p-6 max-h-[70vh] overflow-y-auto">
              <div className="space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <UserCheck className="w-3 h-3" />
                      {lang === 'bn' ? 'পুরো নাম *' : 'Full Name *'}
                    </label>
                    <input 
                      value={userForm.name}
                      onChange={(e) => setUserForm(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-emerald-500 font-medium"
                      placeholder={lang === 'bn' ? 'নাম লিখুন' : 'John Doe'}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <AtSign className="w-3 h-3" />
                      {lang === 'bn' ? 'ইউজারনেম *' : 'Username *'}
                    </label>
                    <input 
                      value={userForm.username}
                      onChange={(e) => setUserForm(prev => ({ ...prev, username: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-emerald-500 font-medium"
                      placeholder="johndoe"
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <Mail className="w-3 h-3" />
                      {lang === 'bn' ? 'ইমেইল' : 'Email'}
                    </label>
                    <input 
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-emerald-500 font-medium"
                      placeholder="john@example.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <Phone className="w-3 h-3" />
                      {lang === 'bn' ? 'ফোন' : 'Phone'}
                    </label>
                    <input 
                      value={userForm.phone}
                      onChange={(e) => setUserForm(prev => ({ ...prev, phone: e.target.value }))}
                      className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-emerald-500 font-medium"
                      placeholder="+880 1234 567890"
                    />
                  </div>
                </div>

                {!editingUser && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                      <Key className="w-3 h-3" />
                      {lang === 'bn' ? 'পাসওয়ার্ড' : 'Password'}
                    </label>
                    <div className="relative">
                      <input 
                        type={showPassword ? 'text' : 'password'}
                        value={userForm.password}
                        onChange={(e) => setUserForm(prev => ({ ...prev, password: e.target.value }))}
                        className="w-full p-3 bg-slate-50 border-2 border-slate-100 rounded-xl outline-none focus:border-emerald-500 font-medium pr-12"
                        placeholder={lang === 'bn' ? 'পাসওয়ার্ড লিখুন' : 'Enter password'}
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>
                )}
                
                {/* Role Selection */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    {lang === 'bn' ? 'ভূমিকা' : 'Role'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {(['Admin', 'Manager', 'Salesman', 'Viewer'] as const).map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => handleRoleChange(role)}
                        className={`p-3 rounded-xl font-bold text-sm border-2 transition-all ${
                          userForm.role === role 
                            ? `${getRoleColor(role)} border-current` 
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {role}
                      </button>
                    ))}
                  </div>
                </div>
                
                {/* Permissions */}
                <div className="space-y-3">
                  <label className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center gap-2">
                    <Shield className="w-3 h-3" />
                    {lang === 'bn' ? 'পারমিশন' : 'Permissions'}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {Object.entries(userForm.permissions).map(([key, value]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => handlePermissionChange(key as keyof typeof defaultPermissions)}
                        className={`p-3 rounded-xl font-medium text-sm border-2 transition-all flex items-center gap-2 ${
                          value 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {value ? <CheckCircle className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Modal Footer */}
            <div className="p-6 bg-slate-50 border-t flex flex-col sm:flex-row gap-3">
              <button 
                onClick={() => setShowUserModal(false)}
                className="flex-1 py-3 bg-white text-slate-600 font-bold rounded-xl border border-slate-200 hover:bg-slate-100 transition-all"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button 
                onClick={handleSaveUser}
                className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
              >
                <Save className="w-4 h-4" />
                {editingUser ? (lang === 'bn' ? 'আপডেট করুন' : 'Update User') : (lang === 'bn' ? 'তৈরি করুন' : 'Create User')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {userToDelete && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md shadow-2xl rounded-3xl overflow-hidden">
            <div className="p-8 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <UserX className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-black text-slate-900 mb-2">{lang === 'bn' ? 'ইউজার মুছবেন?' : 'Delete User?'}</h3>
              <p className="text-slate-500">
                {lang === 'bn' ? 'আপনি কি নিশ্চিত' : 'Are you sure you want to delete'} <span className="font-bold text-slate-700">{userToDelete.name}</span>? {lang === 'bn' ? 'এটি পূর্বাবস্থায় ফেরানো যাবে না।' : 'This action cannot be undone.'}
              </p>
            </div>
            <div className="p-6 bg-slate-50 border-t flex gap-3">
              <button 
                onClick={() => setUserToDelete(null)}
                className="flex-1 py-3 bg-white text-slate-600 font-bold rounded-xl border border-slate-200 hover:bg-slate-100 transition-all"
              >
                {lang === 'bn' ? 'বাতিল' : 'Cancel'}
              </button>
              <button 
                onClick={handleDeleteUser}
                className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl hover:bg-red-700 transition-all"
              >
                {lang === 'bn' ? 'মুছে ফেলুন' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
