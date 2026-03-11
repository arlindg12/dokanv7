// ============================================
// CORE INTERFACES
// ============================================

export interface Product {
  id: string;
  name: string;
  sku: string;
  barcode?: string;
  category: string;
  subCategory?: string;
  unit: string;
  purchasePrice: number;
  salePrice: number;
  wholesalePrice?: number;
  stock: number;
  minStock: number;
  reorderLevel: number;
  maxStock?: number;
  batchNumber?: string;
  expiryDate?: Date | string;
  manufactureDate?: Date | string;
  brand?: string;
  description?: string;
  image?: string;
  imageUrl?: string; // URL for product image from external source
  isActive: boolean;
  isFeatured: boolean;
  taxable: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ProductBatch {
  id: string;
  productId: string;
  batchNumber: string;
  quantity: number;
  purchasePrice: number;
  salePrice: number;
  expiryDate?: Date | string;
  manufactureDate?: Date | string;
  supplierId?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  creditLimit: number;
  due: number;
  totalPurchase: number;
  loyaltyPoints: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Supplier {
  id: string;
  name: string;
  company?: string;
  phone: string;
  email?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  balance: number;
  creditLimit: number;
  totalPurchase: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// SALES INTERFACES
// ============================================

export interface SaleItem {
  id?: string;
  saleId?: string;
  productId: string;
  productName?: string;
  name?: string; // For backward compatibility
  sku?: string;
  quantity: number;
  unitPrice?: number;
  price?: number; // For backward compatibility
  discount?: number;
  taxAmount?: number;
  totalPrice?: number;
  total?: number; // For backward compatibility
  batchNumber?: string;
  expiryDate?: Date | string;
  isReturned?: boolean;
  returnedQty?: number;
}

export interface SalePayment {
  id?: string;
  saleId?: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  createdAt?: Date | string;
}

export interface Sale {
  id: string;
  invoiceNumber: string;
  date: Date | string;
  customerId?: string;
  customerName: string;
  subtotal: number;
  itemDiscount: number;
  cartDiscount: number;
  taxAmount: number;
  shippingCost: number;
  total: number;
  paid: number;
  due: number;
  changeAmount: number;
  paymentMethod: string;
  paymentStatus: 'Pending' | 'Partial' | 'Paid';
  status: 'Draft' | 'Hold' | 'Completed' | 'Returned' | 'Cancelled';
  notes?: string;
  branchId?: string;
  createdBy?: string;
  items: SaleItem[];
  payments?: SalePayment[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ReturnSaleItem {
  id?: string;
  returnSaleId?: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  reason?: string;
}

export interface ReturnSale {
  id: string;
  originalSaleId: string;
  returnNumber: string;
  date: Date | string;
  subtotal: number;
  taxAmount: number;
  total: number;
  reason?: string;
  notes?: string;
  items: ReturnSaleItem[];
  createdAt: Date | string;
}

// ============================================
// PURCHASE INTERFACES
// ============================================

export interface PurchaseItem {
  id?: string;
  purchaseId?: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalPrice: number;
  batchNumber?: string;
  expiryDate?: Date | string;
  manufactureDate?: Date | string;
  salePrice?: number;
}

export interface PurchasePayment {
  id?: string;
  purchaseId?: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  createdAt?: Date | string;
}

export interface Purchase {
  id: string;
  purchaseNumber: string;
  date: Date | string;
  supplierId?: string;
  supplierName: string;
  subtotal: number;
  discount: number;
  taxAmount: number;
  shippingCost: number;
  total: number;
  paid: number;
  balance: number;
  paymentStatus: 'Pending' | 'Partial' | 'Paid';
  status: 'Draft' | 'Ordered' | 'Received' | 'Partial' | 'Cancelled';
  notes?: string;
  branchId?: string;
  createdBy?: string;
  items: PurchaseItem[];
  payments?: PurchasePayment[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// INVENTORY INTERFACES
// ============================================

export interface StockAdjustment {
  id: string;
  productId: string;
  type: 'increase' | 'decrease' | 'damage' | 'theft' | 'correction';
  quantity: number;
  previousStock: number;
  newStock: number;
  reason?: string;
  reference?: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
}

export interface StockTransfer {
  id: string;
  transferNumber: string;
  fromBranchId?: string;
  toBranchId?: string;
  date: Date | string;
  status: 'Pending' | 'InTransit' | 'Completed' | 'Cancelled';
  notes?: string;
  createdBy?: string;
  items: StockTransferItem[];
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface StockTransferItem {
  id?: string;
  transferId?: string;
  productId: string;
  productName: string;
  quantity: number;
  status: string;
}

// ============================================
// ACCOUNTING INTERFACES
// ============================================

export interface Expense {
  id: string;
  date: Date | string;
  category: string;
  subCategory?: string;
  amount: number;
  description?: string;
  paymentMethod: string;
  reference?: string;
  attachment?: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Income {
  id: string;
  date: Date | string;
  category: string;
  amount: number;
  description?: string;
  paymentMethod: string;
  reference?: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface CashBook {
  id: string;
  date: Date | string;
  type: 'cash_in' | 'cash_out';
  amount: number;
  balance: number;
  description?: string;
  reference?: string;
  referenceType?: string;
  referenceId?: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
}

export interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  branchName?: string;
  balance: number;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
  transactions?: BankTransaction[];
}

export interface BankTransaction {
  id: string;
  bankAccountId: string;
  date: Date | string;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  balance: number;
  description?: string;
  reference?: string;
  referenceType?: string;
  referenceId?: string;
  createdAt: Date | string;
}

// ============================================
// LEDGER INTERFACES
// ============================================

export interface CustomerLedger {
  id: string;
  customerId: string;
  date: Date | string;
  type: 'sale' | 'payment' | 'adjustment';
  amount: number;
  balance: number;
  reference?: string;
  referenceType?: string;
  referenceId?: string;
  description?: string;
  createdAt: Date | string;
}

export interface CustomerPayment {
  id: string;
  customerId: string;
  date: Date | string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  createdAt: Date | string;
}

export interface SupplierLedger {
  id: string;
  supplierId: string;
  date: Date | string;
  type: 'purchase' | 'payment' | 'adjustment';
  amount: number;
  balance: number;
  reference?: string;
  referenceType?: string;
  referenceId?: string;
  description?: string;
  createdAt: Date | string;
}

export interface SupplierPayment {
  id: string;
  supplierId: string;
  date: Date | string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  notes?: string;
  createdAt: Date | string;
}

// ============================================
// USER & BRANCH INTERFACES
// ============================================

export interface Branch {
  id: string;
  name: string;
  code: string;
  address?: string;
  phone?: string;
  email?: string;
  managerId?: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  username: string;
  password?: string;
  role: 'Admin' | 'Manager' | 'Salesman' | 'Accountant' | 'Viewer';
  branchId?: string;
  isActive: boolean;
  permissions?: {
    pos?: boolean;
    inventory?: boolean;
    sales?: boolean;
    purchases?: boolean;
    customers?: boolean;
    suppliers?: boolean;
    accounting?: boolean;
    reports?: boolean;
    settings?: boolean;
    users?: boolean;
  };
  lastLogin?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// SETTINGS INTERFACES
// ============================================

export interface AppSettings {
  id: string;
  shopName: string;
  shopLogo?: string;
  shopAddress?: string;
  shopPhone?: string;
  shopEmail?: string;
  shopWebsite?: string;
  taxId?: string;
  registrationNo?: string;
  currency: string;
  currencySymbol: string;
  taxRate: number;
  taxEnabled: boolean;
  receiptHeader?: string;
  receiptFooter?: string;
  receiptWidth: number;
  showLogoOnReceipt: boolean;
  lowStockAlert: number;
  expiryAlertDays: number;
  defaultPaymentMethod: string;
  multiBranch: boolean;
  smsEnabled: boolean;
  smsApiKey?: string;
  smsSenderId?: string;
  emailEnabled: boolean;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  theme: 'light' | 'dark';
  language: 'en' | 'bn';
  autoBackup: boolean;
  backupFrequency: string;
  lastBackup?: Date | string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface PaymentMethodConfig {
  id: string;
  name: string;
  type: 'cash' | 'card' | 'mobile' | 'bank';
  icon?: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

// ============================================
// AUDIT LOG INTERFACE
// ============================================

export interface AuditLog {
  id: string;
  entityType: string;
  entityId: string;
  action: 'create' | 'update' | 'delete' | 'void' | 'return';
  oldData?: string;
  newData?: string;
  userId?: string;
  userName?: string;
  branchId?: string;
  ipAddress?: string;
  userAgent?: string;
  notes?: string;
  createdAt: Date | string;
}

// ============================================
// ACTIVITY LOG INTERFACE (Enhanced Version Control)
// ============================================

export interface ActivityLog {
  id: string;
  entityType: string;
  entityId: string;
  action: 'create' | 'update' | 'delete' | 'restore' | 'void';
  oldData?: Record<string, unknown> | null;
  newData?: Record<string, unknown> | null;
  changes?: Record<string, { old: unknown; new: unknown; type: string }>;
  versionNumber: number;
  userId?: string;
  userName?: string;
  userRole?: string;
  branchId?: string;
  ipAddress?: string;
  userAgent?: string;
  description?: string;
  notes?: string;
  restoredFromId?: string;
  restoredById?: string;
  restoredByName?: string;
  restoredAt?: Date | string;
  createdAt: Date | string;
}

// ============================================
// HELD/DRAFT INTERFACES
// ============================================

export interface HeldSale {
  id: string;
  holdNumber: string;
  data: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
}

export interface DraftPurchase {
  id: string;
  draftNumber: string;
  data: string;
  branchId?: string;
  createdBy?: string;
  createdAt: Date | string;
}

// ============================================
// NOTIFICATION INTERFACE
// ============================================

export interface Notification {
  id: string;
  type: 'low_stock' | 'expiry' | 'payment_due' | 'system';
  title: string;
  message: string;
  entityType?: string;
  entityId?: string;
  isRead: boolean;
  branchId?: string;
  createdAt: Date | string;
}

// ============================================
// VIEW TYPES
// ============================================

export type View = 
  | 'dashboard' 
  | 'inventory' 
  | 'pos' 
  | 'pos-scanner' 
  | 'sales' 
  | 'purchases' 
  | 'customers' 
  | 'suppliers' 
  | 'reports' 
  | 'accounting' 
  | 'settings'
  | 'activity-logs';

// ============================================
// DEFAULT DATA
// ============================================

export const DEFAULT_SETTINGS: Partial<AppSettings> = {
  shopName: 'Dokan Enterprise',
  shopAddress: '123 Business Avenue, Suite 100, City Center',
  shopPhone: '+880 1234 567890',
  shopEmail: 'info@dokan.com',
  currency: 'BDT',
  currencySymbol: '৳',
  taxRate: 5,
  taxEnabled: false,
  receiptFooter: 'Thank you for shopping with us!',
  lowStockAlert: 10,
  expiryAlertDays: 30,
  defaultPaymentMethod: 'Cash',
  theme: 'light',
  language: 'en',
};

export const DEFAULT_CATEGORIES = [
  'Electronics',
  'Grocery',
  'Beverages',
  'Fashion',
  'Medicine',
  'Cosmetics',
  'Stationery',
  'Household',
  'Other'
];

export const EXPENSE_CATEGORIES = [
  'Rent',
  'Utilities',
  'Salaries',
  'Transport',
  'Marketing',
  'Maintenance',
  'Office Supplies',
  'Insurance',
  'Taxes',
  'Other'
];

export const INCOME_CATEGORIES = [
  'Sales',
  'Service',
  'Interest',
  'Rental',
  'Commission',
  'Other Income'
];

export const PAYMENT_METHODS = [
  { id: 'cash', name: 'Cash', type: 'cash', icon: '💵' },
  { id: 'card', name: 'Card', type: 'card', icon: '💳' },
  { id: 'bkash', name: 'bKash', type: 'mobile', icon: '📱' },
  { id: 'nagad', name: 'Nagad', type: 'mobile', icon: '📱' },
  { id: 'bank', name: 'Bank Transfer', type: 'bank', icon: '🏦' },
];
