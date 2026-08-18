import { NextResponse } from 'next/server';
import { readDB, writeDB } from '@/lib/db';
import { getSession } from '@/lib/auth';

// GET settings (questions, weights, roles)
export async function GET() {
  try {
    const db = readDB();
    return NextResponse.json({ settings: db.settings });
  } catch (error) {
    console.error('Settings GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve settings.' }, { status: 500 });
  }
}

// POST update settings - admin-only
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied. Only administrators can save configurations.' }, { status: 403 });
    }

    const { settings } = await request.json();

    if (!settings) {
      return NextResponse.json({ error: 'Settings payload is required.' }, { status: 400 });
    }

    const db = readDB();
    db.settings = {
      ...db.settings,
      ...settings
    };
    writeDB(db);

    return NextResponse.json({ success: true, settings: db.settings });
  } catch (error) {
    console.error('Settings POST error:', error);
    return NextResponse.json({ error: 'Failed to update settings.' }, { status: 500 });
  }
}
