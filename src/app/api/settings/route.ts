import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('app_settings')
      .select('*')
      .limit(1)
      .single();

    if (error) {
      console.error('Fetch settings error:', error);
      // Return default settings
      return NextResponse.json({
        id: 'default',
        shopName: 'Dokan',
        shopAddress: '',
        shopContact: '',
        shopBio: '',
        shopServices: '',
      });
    }

    return NextResponse.json({
      id: data.id,
      shopName: data.shopName || 'Dokan',
      shopAddress: data.shopAddress || '',
      shopContact: data.shopContact || '',
      shopBio: data.shopBio || '',
      shopServices: data.shopServices || '',
    });
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json({
      id: 'default',
      shopName: 'Dokan',
      shopAddress: '',
      shopContact: '',
      shopBio: '',
      shopServices: '',
    });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    
    const { data, error } = await supabase
      .from('app_settings')
      .upsert([{
        id: 'default-settings',
        shopName: body.shopName,
        shopAddress: body.shopAddress,
        shopContact: body.shopContact,
        shopBio: body.shopBio,
        shopServices: body.shopServices,
      }])
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}
