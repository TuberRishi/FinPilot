import { NextResponse } from 'next/server';

/**
 * FinPilot AI — Middleware (Single-User Mode)
 * 
 * In single-user mode, the middleware simply allows all routes through.
 * No authentication or onboarding checks are needed.
 * 
 * The landing page ('/') still works as the public entry point.
 * All dashboard routes are freely accessible.
 */
export async function middleware(req) {
  // Single-user mode: no auth checks needed
  // Simply pass through all requests
  return NextResponse.next();
}

// Routes Middleware should not run on
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|.*\\.png$).*)'],
};
