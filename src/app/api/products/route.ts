import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET() {
  try {
    console.log('Fetching products from Supabase...');
    
    const { data, error } = await supabase
      .from('products')
      .select('*');
    
    console.log('Supabase response:', { data: data?.length, error });
    
    if (error) {
      console.error('Fetch products error:', error);
      return NextResponse.json({ error: error.message, details: error }, { status: 500 });
    }

    if (!data || data.length === 0) {
      console.log('No products found, returning empty array');
      return NextResponse.json([]);
    }

    const products = data.map(p => ({
      id: p.id,
      name: p.name,
      sku: p.sku,
      category: p.category,
      unit: p.unit,
      purchasePrice: p.purchasePrice || 0,
      salePrice: p.salePrice || 0,
      stock: p.stock || 0,
      minStock: p.minStock || 5,
      barcode: p.barcode,
      batchNumber: p.batchNumber,
      expiryDate: p.expiryDate,
      imageUrl: p.imageUrl || p.image_url || undefined,
      createdAt: p.createdAt || p.created_at || new Date().toISOString(),
      updatedAt: p.updatedAt || p.updated_at || new Date().toISOString(),
    }));
    
    console.log('Returning products:', products.length);
    return NextResponse.json(products);
  } catch (error) {
    console.error('Fetch products error:', error);
    return NextResponse.json({ error: 'Failed to fetch products', details: String(error) }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Enforce stock = 0 for new products - stock can only increase through purchases
    const productStock = 0;
    
    // First try with imageUrl
    let { data, error } = await supabase
      .from('products')
      .insert([{
        name: body.name,
        sku: body.sku,
        category: body.category,
        unit: body.unit,
        purchasePrice: body.purchasePrice,
        salePrice: body.salePrice,
        stock: productStock, // Always 0 for new products
        minStock: body.minStock || 5,
        barcode: body.barcode,
        batchNumber: body.batchNumber,
        expiryDate: body.expiryDate,
        imageUrl: body.imageUrl,
      }])
      .select()
      .single();

    // If error is about imageUrl column, try without it
    if (error && (error.message?.includes('imageUrl') || error.message?.includes('column'))) {
      console.log('imageUrl column not found, saving without image...');
      const { data: dataWithoutImage, error: errorWithoutImage } = await supabase
        .from('products')
        .insert([{
          name: body.name,
          sku: body.sku,
          category: body.category,
          unit: body.unit,
          purchasePrice: body.purchasePrice,
          salePrice: body.salePrice,
          stock: productStock, // Always 0 for new products
          minStock: body.minStock || 5,
          barcode: body.barcode,
          batchNumber: body.batchNumber,
          expiryDate: body.expiryDate,
        }])
        .select()
        .single();
      
      if (errorWithoutImage) throw errorWithoutImage;
      return NextResponse.json({ 
        ...dataWithoutImage, 
        _migrationNeeded: true,
        _message: 'Product saved but image not stored. Add imageUrl column to products table in Supabase.'
      });
    }

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error('Create product error:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}
