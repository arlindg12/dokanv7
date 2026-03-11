'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isBangla: boolean;
  mounted: boolean;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // Common
    'app.name': 'Dokan',
    'app.tagline': 'Smart Shop Management',
    'common.dashboard': 'Dashboard',
    'common.pos': 'POS',
    'common.scanner_pos': 'Scanner POS',
    'common.standard_pos': 'Standard POS',
    'common.inventory': 'Inventory',
    'common.sales': 'Sales',
    'common.sales_history': 'Sales History',
    'common.purchases': 'Purchases',
    'common.customers': 'Customers',
    'common.suppliers': 'Suppliers',
    'common.accounting': 'Accounting',
    'common.reports': 'Reports',
    'common.settings': 'Settings',
    'common.logout': 'Logout',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.view': 'View',
    'common.print': 'Print',
    'common.search': 'Search',
    'common.filter': 'Filter',
    'common.export': 'Export',
    'common.refresh': 'Refresh',
    'common.add': 'Add',
    'common.new': 'New',
    'common.clear': 'Clear',
    'common.total': 'Total',
    'common.subtotal': 'Subtotal',
    'common.discount': 'Discount',
    'common.paid': 'Paid',
    'common.due': 'Due',
    'common.balance': 'Balance',
    'common.profit': 'Profit',
    'common.loss': 'Loss',
    'common.revenue': 'Revenue',
    'common.expense': 'Expense',
    'common.status': 'Status',
    'common.date': 'Date',
    'common.time': 'Time',
    'common.actions': 'Actions',
    'common.items': 'Items',
    'common.quantity': 'Quantity',
    'common.price': 'Price',
    'common.unit_price': 'Unit Price',
    'common.amount': 'Amount',
    'common.name': 'Name',
    'common.phone': 'Phone',
    'common.email': 'Email',
    'common.address': 'Address',
    'common.note': 'Note',
    'common.payment': 'Payment',
    'common.cash': 'Cash',
    'common.card': 'Card',
    'common.mobile': 'Mobile Banking',
    'common.complete': 'Complete',
    'common.pending': 'Pending',
    'common.partial': 'Partial',
    
    // Dashboard
    'dashboard.welcome': 'Welcome Back!',
    'dashboard.subtitle': "Here's what's happening with your business today.",
    'dashboard.today_sales': "Today's Sales",
    'dashboard.today_profit': "Today's Profit",
    'dashboard.monthly_revenue': 'Monthly Revenue',
    'dashboard.net_profit': 'Net Profit',
    'dashboard.inventory_value': 'Inventory Value',
    'dashboard.low_stock': 'Low Stock Alert',
    'dashboard.total_customers': 'Total Customers',
    'dashboard.receivables': 'Receivables',
    'dashboard.payables': 'Payables',
    'dashboard.sales_trend': 'Sales Trend',
    'dashboard.top_products': 'Top Products',
    'dashboard.fast_moving': 'Fast Moving',
    'dashboard.dead_stock': 'Dead Stock',
    'dashboard.recent_activity': 'Recent Activity',
    'dashboard.transactions': 'transactions',
    'dashboard.orders': 'orders',
    'dashboard.products': 'products',
    'dashboard.out_of_stock': 'out of stock',
    'dashboard.sold': 'sold',
    'dashboard.locked': 'locked',
    'dashboard.live': 'Live',
    'dashboard.days': 'Days',
    'dashboard.welcome': 'Welcome Back!',
    'dashboard.no_recent_data': 'No recent sales data',
    'dashboard.zero_sales': 'Zero sales in 30 days',
    'dashboard.no_dead_stock': 'No dead stock found',
    'dashboard.no_activity': 'No recent activity',
    'dashboard.fast_moving': 'Fast Moving',
    'dashboard.this_week': 'Last 7 days',
    
    // POS
    'pos.title': 'Point of Sale',
    'pos.scan_barcode': 'Scan Barcode',
    'pos.search_products': 'Search products...',
    'pos.cart': 'Cart',
    'pos.cart_empty': 'Cart is empty',
    'pos.grand_total': 'Grand Total',
    'pos.amount_paid': 'Amount Paid',
    'pos.change': 'Change',
    'pos.complete_sale': 'Complete Sale',
    'pos.select_customer': 'Select Customer',
    'pos.walk_in': 'Walk-in Customer',
    'pos.payment_method': 'Payment Method',
    'pos.quick_amount': 'Quick Amount',
    'pos.discount_type': 'Discount Type',
    'pos.flat': 'Flat',
    'pos.percent': 'Percent',
    'pos.item_discount': 'Item Discount',
    'pos.cart_discount': 'Cart Discount',
    
    // Inventory
    'inventory.title': 'Inventory Management',
    'inventory.subtitle': 'Manage your products and stock',
    'inventory.add_product': 'Add Product',
    'inventory.product_name': 'Product Name',
    'inventory.sku': 'SKU',
    'inventory.barcode': 'Barcode',
    'inventory.category': 'Category',
    'inventory.stock': 'Stock',
    'inventory.min_stock': 'Min Stock',
    'inventory.purchase_price': 'Purchase Price',
    'inventory.sale_price': 'Sale Price',
    'inventory.margin': 'Margin',
    'inventory.expiry_date': 'Expiry Date',
    'inventory.batch_number': 'Batch Number',
    'inventory.all_categories': 'All Categories',
    'inventory.low_stock_filter': 'Low Stock Only',
    'inventory.stock_value': 'Stock Value',
    'inventory.total_products': 'Total Products',
    'inventory.low_stock_items': 'Low Stock Items',
    'inventory.out_of_stock': 'Out of Stock',
    
    // Sales History
    'sales.title': 'Sales History',
    'sales.subtitle': 'View and manage all sales transactions',
    'sales.invoice': 'Invoice',
    'sales.customer': 'Customer',
    'sales.salesman': 'Salesman',
    'sales.total': 'Total',
    'sales.payment_status': 'Payment Status',
    'sales.view_details': 'View Details',
    'sales.edit_sale': 'Edit Sale',
    'sales.delete_sale': 'Delete Sale',
    'sales.no_sales': 'No sales records found',
    
    // Purchases
    'purchases.title': 'Stock Purchases',
    'purchases.subtitle': 'Record and manage inventory from suppliers',
    'purchases.new_purchase': 'New Purchase',
    'purchases.total_purchases': 'Total Purchases',
    'purchases.total_amount': 'Total Amount',
    'purchases.total_paid': 'Total Paid',
    'purchases.total_due': 'Total Due',
    'purchases.invoice': 'Invoice',
    'purchases.supplier': 'Supplier',
    'purchases.date_time': 'Date & Time',
    'purchases.add_payment': 'Add Payment',
    'purchases.return_items': 'Return Items',
    'purchases.audit_trail': 'Audit Trail',
    'purchases.edit_purchase': 'Edit Purchase',
    'purchases.delete_purchase': 'Delete Purchase',
    'purchases.no_purchases': 'No purchase records found',
    'purchases.save_purchase': 'Save Purchase',
    'purchases.purchase_memo': 'Purchase Memo',
    'purchases.fully_paid': 'Fully Paid',
    
    // Reports
    'reports.title': 'Reports & Analytics',
    'reports.subtitle': 'Track performance, sales, and business metrics',
    'reports.overview': 'Overview',
    'reports.sales_tab': 'Sales',
    'reports.salesman_tab': 'Salesman',
    'reports.purchases_tab': 'Purchases',
    'reports.inventory_tab': 'Inventory',
    'reports.profit_tab': 'Profit/Loss',
    'reports.ai_insights': 'AI Business Insights',
    'reports.analyzing': 'Analyzing your business data...',
    
    // Auth
    'auth.login': 'Login',
    'auth.username': 'Username',
    'auth.password': 'Password',
    'auth.remember_me': 'Remember Me',
    'auth.forgot_password': 'Forgot Password?',
    'auth.invalid_credentials': 'Invalid username or password',
    'auth.welcome_back': 'Welcome Back',
    'auth.login_subtitle': 'Sign in to your account to continue',
    'auth.email': 'Email or Username',
    'auth.email_placeholder': 'Enter email or username',
    'auth.password_placeholder': 'Enter password',
    'auth.signing_in': 'Signing In...',
    'auth.demo_credentials': 'Admin Credentials',
    
    // Months
    'month.all': 'All Months',
    'month.january': 'January',
    'month.february': 'February',
    'month.march': 'March',
    'month.april': 'April',
    'month.may': 'May',
    'month.june': 'June',
    'month.july': 'July',
    'month.august': 'August',
    'month.september': 'September',
    'month.october': 'October',
    'month.november': 'November',
    'month.december': 'December',
    'month.select': 'Select Month',
    
    // Period
    'period.today': 'Today',
    'period.yesterday': 'Yesterday',
    'period.week': 'This Week',
    'period.month': 'This Month',
    'period.year': 'This Year',
    'period.custom': 'Custom',
    'period.to': 'to',
    'period.from': 'From',
    
    // Category Filter
    'filter.all': 'All',
    'filter.batch': 'Batch',
    'filter.custom': 'Custom',
    'filter.category': 'Category',
    'filter.action': 'Action',
    'filter.select_batch': 'Select Batch Categories',
    'filter.enter_custom': 'Enter Custom Category',
    
    // History
    'history.title': 'Inventory History',
    'history.added': 'Added',
    'history.purchase': 'Purchase',
    'history.sold': 'Sold',
    'history.damaged': 'Damaged',
    'history.adjusted': 'Adjusted',
    'history.return': 'Return',
    'history.total_entries': 'Total Entries',
    'history.no_history': 'No history found',
    'history.previous': 'Previous',
    'history.new_stock': 'New',
    'history.change': 'Change',
    
    // QR Scanner
    'qr.title': 'QR/Barcode Scanner',
    'qr.scan': 'Scan QR',
    'qr.input_label': 'Enter Barcode/SKU',
    'qr.input_placeholder': 'Enter barcode or SKU...',
    'qr.camera_coming': 'Camera scanner coming soon',
    'qr.use_manual': 'Use manual input for now',
  },
  bn: {
    // Common
    'app.name': 'দোকান',
    'app.tagline': 'স্মার্ট শপ ম্যানেজমেন্ট',
    'common.dashboard': 'ড্যাশবোর্ড',
    'common.pos': 'পিওএস',
    'common.scanner_pos': 'স্ক্যানার পিওএস',
    'common.standard_pos': 'স্ট্যান্ডার্ড পিওএস',
    'common.inventory': 'ইনভেন্টরি',
    'common.sales': 'সেলস',
    'common.sales_history': 'সেলস হিস্ট্রি',
    'common.purchases': 'ক্রয়',
    'common.customers': 'কাস্টমার',
    'common.suppliers': 'সাপ্লায়ার',
    'common.accounting': 'হিসাবনিকাশ',
    'common.reports': 'রিপোর্ট',
    'common.settings': 'সেটিংস',
    'common.logout': 'লগআউট',
    'common.save': 'সেভ',
    'common.cancel': 'বাতিল',
    'common.delete': 'ডিলিট',
    'common.edit': 'এডিট',
    'common.view': 'দেখুন',
    'common.print': 'প্রিন্ট',
    'common.search': 'সার্চ',
    'common.filter': 'ফিল্টার',
    'common.export': 'এক্সপোর্ট',
    'common.refresh': 'রিফ্রেশ',
    'common.add': 'যোগ করুন',
    'common.new': 'নতুন',
    'common.clear': 'মুছুন',
    'common.total': 'মোট',
    'common.subtotal': 'সাবটোটাল',
    'common.discount': 'ডিসকাউন্ট',
    'common.paid': 'পরিশোধিত',
    'common.due': 'বাকি',
    'common.balance': 'ব্যালেন্স',
    'common.profit': 'লাভ',
    'common.loss': 'লস',
    'common.revenue': 'রেভিনিউ',
    'common.expense': 'খরচ',
    'common.status': 'স্ট্যাটাস',
    'common.date': 'তারিখ',
    'common.time': 'সময়',
    'common.actions': 'অ্যাকশন',
    'common.items': 'আইটেম',
    'common.quantity': 'পরিমাণ',
    'common.price': 'দাম',
    'common.unit_price': 'ইউনিট দাম',
    'common.amount': 'পরিমাণ',
    'common.name': 'নাম',
    'common.phone': 'ফোন',
    'common.email': 'ইমেইল',
    'common.address': 'ঠিকানা',
    'common.note': 'নোট',
    'common.payment': 'পেমেন্ট',
    'common.cash': 'ক্যাশ',
    'common.card': 'কার্ড',
    'common.mobile': 'মোবাইল ব্যাংকিং',
    'common.complete': 'সম্পূর্ণ',
    'common.pending': 'বাকি',
    'common.partial': 'আংশিক',
    
    // Dashboard
    'dashboard.welcome': 'স্বাগতম!',
    'dashboard.subtitle': 'আপনার ব্যবসার আজকের অবস্থা দেখুন।',
    'dashboard.today_sales': 'আজকের সেলস',
    'dashboard.today_profit': 'আজকের লাভ',
    'dashboard.monthly_revenue': 'মাসিক রেভিনিউ',
    'dashboard.net_profit': 'নেট লাভ',
    'dashboard.inventory_value': 'ইনভেন্টরি মূল্য',
    'dashboard.low_stock': 'লো স্টক অ্যালার্ট',
    'dashboard.total_customers': 'মোট কাস্টমার',
    'dashboard.receivables': 'পাওনা',
    'dashboard.payables': 'দেনা',
    'dashboard.sales_trend': 'সেলস ট্রেন্ড',
    'dashboard.top_products': 'টপ প্রোডাক্ট',
    'dashboard.fast_moving': 'ফাস্ট মুভিং',
    'dashboard.dead_stock': 'ডেড স্টক',
    'dashboard.recent_activity': 'সাম্প্রতিক কার্যকলাপ',
    'dashboard.transactions': 'লেনদেন',
    'dashboard.orders': 'অর্ডার',
    'dashboard.products': 'প্রোডাক্ট',
    'dashboard.out_of_stock': 'স্টক শেষ',
    'dashboard.sold': 'বিক্রি',
    'dashboard.locked': 'আটকে আছে',
    'dashboard.live': 'লাইভ',
    'dashboard.days': 'দিন',
    
    // POS
    'pos.title': 'পয়েন্ট অফ সেল',
    'pos.scan_barcode': 'বারকোড স্ক্যান করুন',
    'pos.search_products': 'প্রোডাক্ট খুঁজুন...',
    'pos.cart': 'কার্ট',
    'pos.cart_empty': 'কার্ট খালি',
    'pos.grand_total': 'গ্র্যান্ড টোটাল',
    'pos.amount_paid': 'পরিশোধিত টাকা',
    'pos.change': 'বদলি',
    'pos.complete_sale': 'সেল সম্পূর্ণ করুন',
    'pos.select_customer': 'কাস্টমার নির্বাচন করুন',
    'pos.walk_in': 'ওয়াক-ইন কাস্টমার',
    'pos.payment_method': 'পেমেন্ট পদ্ধতি',
    'pos.quick_amount': 'কুইক অ্যামাউন্ট',
    'pos.discount_type': 'ডিসকাউন্ট টাইপ',
    'pos.flat': 'ফ্ল্যাট',
    'pos.percent': 'পার্সেন্ট',
    'pos.item_discount': 'আইটেম ডিসকাউন্ট',
    'pos.cart_discount': 'কার্ট ডিসকাউন্ট',
    
    // Inventory
    'inventory.title': 'ইনভেন্টরি ম্যানেজমেন্ট',
    'inventory.subtitle': 'আপনার প্রোডাক্ট এবং স্টক পরিচালনা করুন',
    'inventory.add_product': 'প্রোডাক্ট যোগ করুন',
    'inventory.product_name': 'প্রোডাক্টের নাম',
    'inventory.sku': 'এসকেইউ',
    'inventory.barcode': 'বারকোড',
    'inventory.category': 'ক্যাটেগরি',
    'inventory.stock': 'স্টক',
    'inventory.min_stock': 'ন্যূনতম স্টক',
    'inventory.purchase_price': 'ক্রয় মূল্য',
    'inventory.sale_price': 'বিক্রয় মূল্য',
    'inventory.margin': 'মার্জিন',
    'inventory.expiry_date': 'মেয়াদ শেষ',
    'inventory.batch_number': 'ব্যাচ নম্বর',
    'inventory.all_categories': 'সব ক্যাটেগরি',
    'inventory.low_stock_filter': 'শুধুমাত্র লো স্টক',
    'inventory.stock_value': 'স্টক মূল্য',
    'inventory.total_products': 'মোট প্রোডাক্ট',
    'inventory.low_stock_items': 'লো স্টক আইটেম',
    'inventory.out_of_stock': 'স্টক শেষ',
    
    // Sales History
    'sales.title': 'সেলস হিস্ট্রি',
    'sales.subtitle': 'সব সেলস লেনদেন দেখুন এবং পরিচালনা করুন',
    'sales.invoice': 'ইনভয়েস',
    'sales.customer': 'কাস্টমার',
    'sales.salesman': 'সেলসম্যান',
    'sales.total': 'মোট',
    'sales.payment_status': 'পেমেন্ট স্ট্যাটাস',
    'sales.view_details': 'বিস্তারিত দেখুন',
    'sales.edit_sale': 'সেল এডিট করুন',
    'sales.delete_sale': 'সেল ডিলিট করুন',
    'sales.no_sales': 'কোনো সেলস রেকর্ড পাওয়া যায়নি',
    
    // Purchases
    'purchases.title': 'স্টক ক্রয়',
    'purchases.subtitle': 'সাপ্লায়ার থেকে ইনভেন্টরি রেকর্ড করুন',
    'purchases.new_purchase': 'নতুন ক্রয়',
    'purchases.total_purchases': 'মোট ক্রয়',
    'purchases.total_amount': 'মোট টাকা',
    'purchases.total_paid': 'মোট পরিশোধিত',
    'purchases.total_due': 'মোট বাকি',
    'purchases.invoice': 'ইনভয়েস',
    'purchases.supplier': 'সাপ্লায়ার',
    'purchases.date_time': 'তারিখ ও সময়',
    'purchases.add_payment': 'পেমেন্ট যোগ করুন',
    'purchases.return_items': 'আইটেম ফেরত',
    'purchases.audit_trail': 'অডিট ট্রেইল',
    'purchases.edit_purchase': 'ক্রয় এডিট করুন',
    'purchases.delete_purchase': 'ক্রয় ডিলিট করুন',
    'purchases.no_purchases': 'কোনো ক্রয় রেকর্ড পাওয়া যায়নি',
    'purchases.save_purchase': 'ক্রয় সেভ করুন',
    'purchases.purchase_memo': 'ক্রয় মেমো',
    'purchases.fully_paid': 'সম্পূর্ণ পরিশোধিত',
    
    // Reports
    'reports.title': 'রিপোর্ট ও বিশ্লেষণ',
    'reports.subtitle': 'পারফরম্যান্স, সেলস এবং ব্যবসায়িক মেট্রিক্স ট্র্যাক করুন',
    'reports.overview': 'ওভারভিউ',
    'reports.sales_tab': 'সেলস',
    'reports.salesman_tab': 'সেলসম্যান',
    'reports.purchases_tab': 'ক্রয়',
    'reports.inventory_tab': 'ইনভেন্টরি',
    'reports.profit_tab': 'লাভ/লস',
    'reports.ai_insights': 'এআই ব্যবসায়িক ইনসাইটস',
    'reports.analyzing': 'আপনার ব্যবসার ডাটা বিশ্লেষণ করা হচ্ছে...',
    
    // Auth
    'auth.login': 'লগইন',
    'auth.username': 'ইউজারনেম',
    'auth.password': 'পাসওয়ার্ড',
    'auth.remember_me': 'আমাকে মনে রাখুন',
    'auth.forgot_password': 'পাসওয়ার্ড ভুলে গেছেন?',
    'auth.invalid_credentials': 'ইউজারনেম বা পাসওয়ার্ড ভুল',
    'auth.welcome_back': 'স্বাগতম',
    'auth.login_subtitle': 'চালিয়ে যেতে আপনার অ্যাকাউন্টে সাইন ইন করুন',
    'auth.email': 'ইমেইল বা ইউজারনেম',
    'auth.email_placeholder': 'ইমেইল বা ইউজারনেম লিখুন',
    'auth.password_placeholder': 'পাসওয়ার্ড লিখুন',
    'auth.signing_in': 'লগইন হচ্ছে...',
    'auth.demo_credentials': 'অ্যাডমিন তথ্য',
    
    // Months
    'month.all': 'সব মাস',
    'month.january': 'জানুয়ারি',
    'month.february': 'ফেব্রুয়ারি',
    'month.march': 'মার্চ',
    'month.april': 'এপ্রিল',
    'month.may': 'মে',
    'month.june': 'জুন',
    'month.july': 'জুলাই',
    'month.august': 'আগস্ট',
    'month.september': 'সেপ্টেম্বর',
    'month.october': 'অক্টোবর',
    'month.november': 'নভেম্বর',
    'month.december': 'ডিসেম্বর',
    'month.select': 'মাস নির্বাচন করুন',
    
    // Period
    'period.today': 'আজ',
    'period.yesterday': 'গতকাল',
    'period.week': 'এই সপ্তাহ',
    'period.month': 'এই মাস',
    'period.year': 'এই বছর',
    'period.custom': 'কাস্টম',
    'period.to': 'থেকে',
    'period.from': 'হতে',
    
    // Category Filter
    'filter.all': 'সব',
    'filter.batch': 'ব্যাচ',
    'filter.custom': 'কাস্টম',
    'filter.category': 'ক্যাটেগরি',
    'filter.action': 'অ্যাকশন',
    'filter.select_batch': 'ব্যাচ ক্যাটেগরি নির্বাচন করুন',
    'filter.enter_custom': 'কাস্টম ক্যাটেগরি লিখুন',
    
    // History
    'history.title': 'ইনভেন্টরি হিস্ট্রি',
    'history.added': 'যোগ হয়েছে',
    'history.purchase': 'ক্রয়',
    'history.sold': 'বিক্রয় হয়েছে',
    'history.damaged': 'ক্ষতি',
    'history.adjusted': 'অ্যাডজাস্ট',
    'history.return': 'রিটার্ন',
    'history.total_entries': 'মোট এন্ট্রি',
    'history.no_history': 'কোনো হিস্ট্রি পাওয়া যায়নি',
    'history.previous': 'পূর্ববর্তী',
    'history.new_stock': 'নতুন',
    'history.change': 'পরিবর্তন',
    
    // QR Scanner
    'qr.title': 'QR/বারকোড স্ক্যানার',
    'qr.scan': 'QR স্ক্যান',
    'qr.input_label': 'বারকোড/SKU ইনপুট',
    'qr.input_placeholder': 'বারকোড বা SKU লিখুন...',
    'qr.camera_coming': 'ক্যামেরা স্ক্যানার শীঘ্রই আসছে',
    'qr.use_manual': 'বর্তমানে ম্যানুয়াল ইনপুট ব্যবহার করুন',
  },
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // Always start with 'en' to ensure server and client match during hydration
  const [language, setLanguageState] = useState<Language>('en');
  const [mounted, setMounted] = useState(false);

  // Update language from localStorage after hydration
  useEffect(() => {
    const savedLang = localStorage.getItem('dokan_language') as Language;
    if (savedLang && (savedLang === 'en' || savedLang === 'bn')) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLanguageState(savedLang);
    }
    setMounted(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('dokan_language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isBangla: language === 'bn', mounted }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Currency formatting helper - BDT (৳) by default
export const formatCurrency = (amount: number): string => {
  return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
};

// Currency symbol constant
export const CURRENCY_SYMBOL = '৳';

// Months array for selectors
export const MONTHS = [
  { key: 'all', en: 'All Months', bn: 'সব মাস' },
  { key: '0', en: 'January', bn: 'জানুয়ারি' },
  { key: '1', en: 'February', bn: 'ফেব্রুয়ারি' },
  { key: '2', en: 'March', bn: 'মার্চ' },
  { key: '3', en: 'April', bn: 'এপ্রিল' },
  { key: '4', en: 'May', bn: 'মে' },
  { key: '5', en: 'June', bn: 'জুন' },
  { key: '6', en: 'July', bn: 'জুলাই' },
  { key: '7', en: 'August', bn: 'আগস্ট' },
  { key: '8', en: 'September', bn: 'সেপ্টেম্বর' },
  { key: '9', en: 'October', bn: 'অক্টোবর' },
  { key: '10', en: 'November', bn: 'নভেম্বর' },
  { key: '11', en: 'December', bn: 'ডিসেম্বর' },
];
