import { NextResponse } from 'next/server';
import { clearSession, getSession } from '@/lib/auth';
import { logActivity } from '@/lib/db';

export async function POST() {
  try {
    const session = await getSession();
    if (session) {
      logActivity(session.id, session.fullName, 'logout');
    }
    await clearSession();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Logout API error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during logout.' }, { status: 500 });
  }
}
