import { NextResponse } from 'next/server';
import { supabase, generateId } from '@/lib/db';

export async function GET() {
  try {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .order('createdAt', { ascending: false });

    if (error) {
      console.error('Fetch users error:', error);
      return NextResponse.json([]);
    }

    // Return without passwords
    const users = (data || []).map(u => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      username: u.username,
      role: u.role || 'Salesman',
      isActive: u.isActive ?? true,
      permissions: u.permissions || {},
      lastLogin: u.lastLogin,
      createdAt: u.createdAt || new Date().toISOString(),
      updatedAt: u.updatedAt || new Date().toISOString(),
    }));
    
    return NextResponse.json(users);
  } catch (error) {
    console.error('Fetch users error:', error);
    return NextResponse.json([]);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Check if username already exists
    const { data: existingUsers } = await supabase
      .from('app_users')
      .select('id')
      .eq('username', body.username);
    
    if (existingUsers && existingUsers.length > 0) {
      return NextResponse.json({ error: 'Username already exists' }, { status: 400 });
    }
    
    const userId = generateId();
    const now = new Date().toISOString();
    
    const userData = {
      id: userId,
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      username: body.username,
      password: body.password || '123456',
      role: body.role || 'Salesman',
      isActive: body.isActive ?? true,
      permissions: body.permissions || {},
      lastLogin: null,
      createdAt: now,
      updatedAt: now,
    };

    const { data, error } = await supabase
      .from('app_users')
      .insert([userData])
      .select()
      .single();

    if (error) {
      console.error('Create user error:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    
    console.log('User saved to Supabase:', data.username);
    
    // Return without password
    return NextResponse.json({
      id: data.id,
      name: data.name,
      email: data.email,
      phone: data.phone,
      username: data.username,
      role: data.role,
      isActive: data.isActive,
      permissions: data.permissions,
      lastLogin: data.lastLogin,
      createdAt: data.createdAt,
      updatedAt: data.updatedAt,
    });
  } catch (error) {
    console.error('Create user error:', error);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
