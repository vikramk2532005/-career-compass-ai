import { NextResponse } from 'next/server';
import { readDB } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
    }

    const db = readDB();
    // Return activities sorted by latest first (already sorted in logActivity, but ensure it)
    const list = [...db.activities];
    list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    return NextResponse.json({ activities: list });
  } catch (error) {
    console.error('Activities GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve activity data.' }, { status: 500 });
  }
}
