import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { encrypt } from '../../../../src/lib/auth';
import UserRepository from '../../../../src/db/userRepository';
import { cookies } from 'next/headers';

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'All fields are required' }, { status: 400 });
    }

    const userRepository = new UserRepository();
    await userRepository.connect();

    // Check if user already exists
    const existingUser = await userRepository.collection.findOne({ email });
    if (existingUser) {
      return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user in DB
    const userId = 'user_' + Date.now();
    const newUser = {
      userId,
      name,
      email,
      password: hashedPassword,
      hasCompletedOnboarding: false,
      createdAt: new Date(),
      settings: { currency: 'INR', riskTolerance: 'Moderate' }
    };
    
    await userRepository.collection.insertOne(newUser);

    // Create session
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
    const session = await encrypt({ userId, name, email, hasCompletedOnboarding: false, expires });

    // Save session in cookie
    const cookieStore = await cookies();
    cookieStore.set('session', session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true, user: { name, email } }, { status: 201 });
  } catch (error) {
    console.error('[API] Auth Register Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
