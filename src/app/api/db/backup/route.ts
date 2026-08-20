import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { getSession } from '@/lib/auth';

// GET backup - admin-only
export async function GET() {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
    }

    const db = readDB();
    return NextResponse.json(db);
  } catch (error) {
    console.error('Backup GET error:', error);
    return NextResponse.json({ error: 'Failed to generate backup.' }, { status: 500 });
  }
}

// POST restore backup - admin-only
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
    }

    const newDb = await request.json();

    if (!newDb || !Array.isArray(newDb.students) || !Array.isArray(newDb.assessments) || !Array.isArray(newDb.activities) || !newDb.settings) {
      return NextResponse.json({ error: 'Invalid database backup structure.' }, { status: 400 });
    }

    writeDB(newDb);

    return NextResponse.json({ success: true, message: 'Database successfully restored.' });
  } catch (error) {
    console.error('Backup POST error:', error);
    return NextResponse.json({ error: 'Failed to restore database.' }, { status: 500 });
  }
}
