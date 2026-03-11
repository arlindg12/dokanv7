import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('customers')
      .select('*');

    if (error) {
      console.error('Fetch customers error:', error);
      return NextResponse.json([]);
    }

    const customers = (data || []).map(c => ({
      id: c.id,
      name: c.name,
      phone: c.phone,
      email: c.email,
      address: c.address,
      due: c.due || 0,
      totalPurchase: c.totalPurchase || 0,
      createdAt: c.createdAt || c.created_at || new Date().toISOString(),
      updatedAt: c.updatedAt || c.updated_at || new Date().toISOString(),
    }));
    
    return NextResponse.json(customers);
  } catch (error) {
    console.error('Fetch customers error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { data, error } = await supabase
      .from('customers')
      .insert([{
        name: body.name,
        phone: body.phone,
        email: body.email,
        address: body.address,
        due: body.due || 0,
      }])
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error('Create customer error:', error);
    return NextResponse.json({ error: 'Failed to create customer' }, { status: 500 });
  }
}
