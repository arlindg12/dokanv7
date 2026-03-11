import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    console.log(`PUT /api/products/${id} - Updating:`, { stock: body.stock });
    
    const updateData: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };
    
    // Only include fields that are provided
    if (body.name !== undefined) updateData.name = body.name;
    if (body.sku !== undefined) updateData.sku = body.sku;
    if (body.category !== undefined) updateData.category = body.category;
    if (body.unit !== undefined) updateData.unit = body.unit;
    if (body.purchasePrice !== undefined) updateData.purchasePrice = body.purchasePrice;
    if (body.salePrice !== undefined) updateData.salePrice = body.salePrice;
    if (body.stock !== undefined) updateData.stock = body.stock;
    if (body.minStock !== undefined) updateData.minStock = body.minStock;
    if (body.barcode !== undefined) updateData.barcode = body.barcode;
    if (body.batchNumber !== undefined) updateData.batchNumber = body.batchNumber;
    if (body.expiryDate !== undefined) updateData.expiryDate = body.expiryDate;
    if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;

    let { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single();

    // If error is about imageUrl column, try without it
    if (error && (error.message?.includes('imageUrl') || error.message?.includes('column'))) {
      console.log('imageUrl column not found, updating without image...');
      const { imageUrl, ...dataWithoutImage } = updateData;
      const { data: updatedData, error: updateError } = await supabase
        .from('products')
        .update(dataWithoutImage)
        .eq('id', id)
        .select()
        .single();
      
      if (updateError) throw updateError;
      console.log(`PUT /api/products/${id} - Success (without image)`);
      return NextResponse.json({ 
        ...updatedData, 
        _migrationNeeded: true,
        _message: 'Product updated but image not stored. Add imageUrl column to products table in Supabase.'
      });
    }

    if (error) {
      console.error(`PUT /api/products/${id} - Error:`, error);
      throw error;
    }
    console.log(`PUT /api/products/${id} - Success:`, { stock: data?.stock });
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to update product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}
