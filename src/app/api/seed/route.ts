import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST() {
  try {
    console.log('Seeding database...');

    // Check if already seeded
    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    if (count && count > 0) {
      console.log('Database already has products, skipping seed');
      return NextResponse.json({ message: 'Database already seeded' });
    }

    // Create default categories
    const categories = ['Beverages', 'Electronics', 'Grocery', 'Fashion', 'Other'];
    for (const cat of categories) {
      await supabase.from('categories').insert([{ name: cat }]);
    }

    // Create initial products with sample images
    const products = [
      { 
        name: 'Premium Coffee Beans', 
        sku: 'CF-001', 
        category: 'Beverages', 
        unit: 'kg', 
        purchasePrice: 12.0, 
        salePrice: 22.0, 
        stock: 45, 
        minStock: 10,
        imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=300&fit=crop'
      },
      { 
        name: 'Organic Green Tea', 
        sku: 'GT-002', 
        category: 'Beverages', 
        unit: 'box', 
        purchasePrice: 5.0, 
        salePrice: 8.5, 
        stock: 120, 
        minStock: 20,
        imageUrl: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?w=400&h=300&fit=crop'
      },
      { 
        name: 'Dark Chocolate 70%', 
        sku: 'CH-003', 
        category: 'Grocery', 
        unit: 'pcs', 
        purchasePrice: 1.5, 
        salePrice: 3.0, 
        stock: 8, 
        minStock: 15,
        imageUrl: 'https://images.unsplash.com/photo-1548907040-4baa42d10919?w=400&h=300&fit=crop'
      },
      { 
        name: 'Himalayan Salt', 
        sku: 'SL-004', 
        category: 'Grocery', 
        unit: 'kg', 
        purchasePrice: 3.0, 
        salePrice: 6.0, 
        stock: 30, 
        minStock: 5,
        imageUrl: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?w=400&h=300&fit=crop'
      },
    ];
    
    for (const product of products) {
      const { error } = await supabase.from('products').insert([product]);
      if (error) {
        console.error('Error inserting product:', product.name, error);
        // Try without imageUrl if column doesn't exist
        if (error.message?.includes('imageUrl') || error.message?.includes('column')) {
          const { imageUrl, ...productWithoutImage } = product;
          await supabase.from('products').insert([productWithoutImage]);
          console.log('Inserted product without imageUrl:', product.name);
        }
      } else {
        console.log('Inserted product:', product.name);
      }
    }

    // Create initial customers
    const customers = [
      { name: 'John Doe', phone: '0123456789', email: 'john@example.com', due: 50.0 },
      { name: 'Jane Smith', phone: '0987654321', due: 0 },
    ];
    for (const customer of customers) {
      await supabase.from('customers').insert([customer]);
    }

    // Create initial suppliers
    const suppliers = [
      { name: 'Global Foods Ltd', contact: '0111222333', balance: 1200 },
    ];
    for (const supplier of suppliers) {
      await supabase.from('suppliers').insert([supplier]);
    }

    // Create default admin user
    await supabase.from('app_users').insert([{
      name: 'Admin',
      role: 'Admin',
      username: 'admin',
    }]);

    // Create default settings
    await supabase.from('app_settings').insert([{
      id: 'default-settings',
      shopName: 'Dokan Enterprise',
      shopAddress: '123 Business Avenue, Suite 100, City Center',
      shopContact: '+880 1234 567890',
      shopBio: 'Premium Quality - Retail & Wholesale',
      shopServices: 'Smartphones - Laptops - CCTV - Electronics Accessories - Repairing',
    }]);

    return NextResponse.json({ message: 'Database seeded successfully' });
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ error: 'Failed to seed database', details: String(error) }, { status: 500 });
  }
}
