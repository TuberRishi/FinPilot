import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { encrypt } from '../../../../src/lib/auth';
import UserRepository from '../../../../src/db/userRepository';
import { cookies } from 'next/headers';

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const userRepository = new UserRepository();
    await userRepository.connect();

    // Find user
    const user = await userRepository.collection.findOne({ email });
    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Create session
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    const session = await encrypt({ 
      userId: user.userId, 
      name: user.name, 
      email: user.email,
      hasCompletedOnboarding: user.hasCompletedOnboarding || false,
      expires 
    });

    // Save session in cookie
    const cookieStore = await cookies();
    cookieStore.set('session', session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true, user: { name: user.name, email: user.email } }, { status: 200 });
  } catch (error) {
    console.error('[API] Auth Login Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
