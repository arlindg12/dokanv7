import { NextResponse } from 'next/server';
import { supabase } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    // Find user by email or username from Supabase
    const { data: usersByEmail, error: error1 } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', email);
    
    let user = usersByEmail?.[0];
    
    // If not found by email, try username
    if (!user) {
      const { data: usersByUsername } = await supabase
        .from('app_users')
        .select('*')
        .eq('username', email);
      user = usersByUsername?.[0];
    }

    if (user) {
      // Verify password
      if (user.password !== password) {
        return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
      }

      if (user.isActive === false) {
        return NextResponse.json({ error: 'Account is disabled' }, { status: 403 });
      }

      // Update last login
      await supabase
        .from('app_users')
        .update({ lastLogin: new Date().toISOString() })
        .eq('id', user.id);

      console.log('Login successful:', user.username);

      return NextResponse.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          username: user.username,
          role: user.role,
          permissions: user.permissions,
        }
      });
    }

    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}
