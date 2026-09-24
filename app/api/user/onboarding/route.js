/**
 * FinPilot AI — Onboarding API (Single-User Mode)
 * 
 * POST /api/user/onboarding
 * 
 * Saves the user's income, expenses, and risk tolerance from the
 * 3-step onboarding wizard. In single-user MVP mode, this writes
 * directly to the master_user profile without requiring a session
 * cookie (no more 401 Unauthorized).
 * 
 * If a session cookie exists, it is updated for backward compatibility.
 */

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ensureMasterUser, updateUserProfile } from '@/src/db/userRepository';

export async function POST(req) {
  try {
    const { income, expenses, riskTolerance } = await req.json();

    // ── Validate inputs ──
    if (!income || income <= 0) {
      return NextResponse.json({ error: 'Monthly income is required' }, { status: 400 });
    }

    // ── Ensure the master user exists (auto-seeds if first run) ──
    await ensureMasterUser();

    // ── Write to the master user's root-level fields ──
    // These field names match the userRepository schema exactly:
    //   monthlyIncome, monthlyExpenses, riskTolerance, hasCompletedOnboarding
    const updated = await updateUserProfile({
      monthlyIncome: Number(income),
      monthlyExpenses: Number(expenses) || 0,
      riskTolerance: (riskTolerance || 'moderate').toLowerCase(),
      hasCompletedOnboarding: true,
    });

    // ── Gracefully update session cookie if one exists (backward compat) ──
    try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get('session')?.value;
      if (sessionCookie) {
        const { encrypt, decrypt } = await import('@/src/lib/auth');
        const session = await decrypt(sessionCookie);
        if (session?.userId) {
          const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
          const newSession = await encrypt({
            ...session,
            hasCompletedOnboarding: true,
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
      }
    } catch (cookieErr) {
      // Cookie update is non-critical in single-user mode — silently continue
      console.warn('[Onboarding] Cookie update skipped:', cookieErr.message);
    }

    return NextResponse.json({ success: true, profile: updated }, { status: 200 });
  } catch (error) {
    console.error('[API] Onboarding Error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

