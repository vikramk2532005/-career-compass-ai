import { NextResponse } from 'next/server';
import { readDB, logActivity } from '@/lib/db';
import { isAdminEmail, setSession, UserSession } from '@/lib/auth';
import fs from 'fs';
import path from 'path';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const lowerEmail = email.toLowerCase();

    // Check if Admin Login
    if (isAdminEmail(lowerEmail)) {
      let adminPass = 'AdminPass123!';
      try {
        const adminConfigPath = path.join(process.cwd(), 'admin.json');
        if (fs.existsSync(adminConfigPath)) {
          const config = JSON.parse(fs.readFileSync(adminConfigPath, 'utf-8'));
          if (config.password) {
            adminPass = config.password;
          }
        }
      } catch (err) {
        console.error('Failed to read admin.json:', err);
      }

      // Also support env var fallback
      if (process.env.ADMIN_PASSWORD) {
        adminPass = process.env.ADMIN_PASSWORD;
      }

      if (password === adminPass) {
        const session: UserSession = {
          id: 'admin',
          email: lowerEmail,
          fullName: 'Administrator',
          role: 'admin'
        };
        await setSession(session);
        return NextResponse.json({ success: true, user: session });
      } else {
        return NextResponse.json({ error: 'Access Denied. You are not authorized to access the Admin Dashboard.' }, { status: 403 });
      }
    }

    // Student Login
    const db = readDB();
    const student = db.students.find(s => s.email.toLowerCase() === lowerEmail);

    if (!student) {
      return NextResponse.json({ error: 'Invalid email or password. Student not registered.' }, { status: 401 });
    }

    // In local development, we don't store student passwords, any password works for convenience
    // For production/Supabase, it would handle its own password verification
    const session: UserSession = {
      id: student.id,
      email: student.email,
      fullName: student.fullName,
      role: 'student',
      specialization: student.specialization
    };

    await setSession(session);

    // Audit logs
    logActivity(student.id, student.fullName, 'login');

    return NextResponse.json({ success: true, user: session });
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during login.' }, { status: 500 });
  }
}
