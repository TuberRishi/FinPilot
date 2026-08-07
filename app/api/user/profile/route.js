import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt, encrypt } from '../../../../src/lib/auth';
import UserRepository from '../../../../src/db/userRepository';

/**
 * GET /api/user/profile
 * Returns full user profile from MongoDB (not just session data).
 */
export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await decrypt(sessionCookie);
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const userRepository = new UserRepository();
    await userRepository.connect();

    const user = await userRepository.collection.findOne(
      { userId: session.userId },
      { projection: { password: 0, _id: 0 } }
    );

    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error('[API] Profile GET Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

/**
 * PUT /api/user/profile
 * Updates user profile fields: name, currency, riskTolerance, income, expenses.
 */
export async function PUT(req) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    if (!sessionCookie) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const session = await decrypt(sessionCookie);
    if (!session?.userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { name, currency, riskTolerance, income, expenses } = body;

    const updateDoc = {};
    if (name) updateDoc.name = name;
    if (currency) updateDoc['settings.currency'] = currency;
    if (riskTolerance) updateDoc['settings.riskTolerance'] = riskTolerance;
    if (income !== undefined) updateDoc['financials.income'] = Number(income);
    if (expenses !== undefined) updateDoc['financials.expenses'] = Number(expenses);

    const userRepository = new UserRepository();
    await userRepository.connect();

    await userRepository.collection.updateOne(
      { userId: session.userId },
      { $set: updateDoc }
    );

    // If name was updated, refresh the JWT session to reflect new name
    if (name) {
      const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      const newSession = await encrypt({
        ...session,
        name,
        expires,
      });
      cookieStore.set('session', newSession, {
        expires,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
      });
    }

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('[API] Profile PUT Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
