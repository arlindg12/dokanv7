import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { data, error } = await supabase
      .from('purchases')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    if (!data) {
      return NextResponse.json({ error: 'Purchase not found' }, { status: 404 });
    }
    return NextResponse.json({
      ...data,
      items: JSON.parse(data.items),
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch purchase' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { data, error } = await supabase
      .from('purchases')
      .update({
        date: body.date,
        supplierId: body.supplierId,
        supplierName: body.supplierName,
        items: JSON.stringify(body.items),
        subtotal: body.subtotal,
        discount: body.discount,
        total: body.total,
        paid: body.paid,
        balance: body.balance,
        updatedAt: new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({
      ...data,
      items: body.items,
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update purchase' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Get purchase data before deleting to restore stock
    const { data: purchase } = await supabase
      .from('purchases')
      .select('items')
      .eq('id', id)
      .single();
    
    if (purchase) {
      const items = typeof purchase.items === 'string' ? JSON.parse(purchase.items) : (purchase.items || []);
      
      // Restore stock (reduce) for each item
      for (const item of items) {
        if (item.productId) {
          const { data: product } = await supabase
            .from('products')
            .select('stock, name')
            .eq('id', item.productId)
            .single();
          
          if (product) {
            const newStock = Math.max(0, (product.stock || 0) - Math.abs(item.quantity || 0));
            console.log(`Purchase Delete: Restoring ${product.name}: ${product.stock} - ${item.quantity} = ${newStock}`);
            
            await supabase
              .from('products')
              .update({ stock: newStock })
              .eq('id', item.productId);
          }
        }
      }
    }
    
    const { error } = await supabase
      .from('purchases')
      .delete()
      .eq('id', id);

    if (error) throw error;
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete purchase' }, { status: 500 });
  }
}
