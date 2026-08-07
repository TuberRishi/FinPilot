import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt, encrypt } from '../../../../src/lib/auth';
import UserRepository from '../../../../src/db/userRepository';

export async function POST(req) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await decrypt(sessionCookie);
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { income, expenses, riskTolerance } = await req.json();

    const userRepository = new UserRepository();
    await userRepository.connect();

    await userRepository.collection.updateOne(
      { userId: session.userId },
      { 
        $set: { 
          'financials.income': Number(income),
          'financials.expenses': Number(expenses),
          'settings.riskTolerance': riskTolerance,
          hasCompletedOnboarding: true 
        } 
      }
    );

    // Create new session token with updated flag
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    const newSession = await encrypt({
      ...session,
      hasCompletedOnboarding: true,
      expires
    });

    cookieStore.set('session', newSession, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('[API] Onboarding Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
