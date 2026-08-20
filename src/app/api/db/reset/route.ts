import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { getSession } from '@/lib/auth';

// POST reset - admin-only
export async function POST() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
    }

    const db = readDB();
    
    // Wipe data tables
    db.students = [];
    db.assessments = [];
    db.activities = [];

    writeDB(db);

    return NextResponse.json({ success: true, message: 'Database successfully cleared.' });
  } catch (error) {
    console.error('Database reset error:', error);
    return NextResponse.json({ error: 'Failed to reset database.' }, { status: 500 });
  }
}
