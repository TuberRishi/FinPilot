import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { decrypt } from '../../../../src/lib/auth';
import { getUserProfile } from '../../../../src/db/userRepository';

/**
 * GET /api/auth/me
 * 
 * Returns the current user's identity for the Topbar.
 * Priority order:
 *   1. Active session cookie (if user logged in normally)
 *   2. MongoDB master_user profile (single-user fallback)
 * 
 * This ensures the Topbar always shows the real profile name
 * even when the user navigates directly to /dashboard without logging in.
 */
export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session')?.value;
    
    if (sessionCookie) {
      const session = await decrypt(sessionCookie);
      if (session?.name) {
        return NextResponse.json({ user: { name: session.name, email: session.email } }, { status: 200 });
      }
    }

    // Single-user fallback: sync with master_user MongoDB profile
    const profile = await getUserProfile();
    return NextResponse.json({
      user: { name: profile?.name || 'User', email: profile?.email || 'user@finpilot.local' }
    }, { status: 200 });
  } catch (error) {
    // Last resort: return a safe default so Topbar never breaks
    return NextResponse.json({ user: { name: 'User', email: 'user@finpilot.local' } }, { status: 200 });
  }
}
