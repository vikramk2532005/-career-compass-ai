import { cookies } from 'next/headers';
import { readDB, writeDB, Student, logActivity } from './db';
import fs from 'fs';
import path from 'path';

const SESSION_COOKIE_NAME = 'cc_session';

export interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'admin';
  specialization?: string;
}

/**
 * Check if the email matches the configured admin email
 */
export function isAdminEmail(email: string): boolean {
  let adminEmail = 'admin@careercompass.ai';
  try {
    const adminConfigPath = path.join(process.cwd(), 'admin.json');
    if (fs.existsSync(adminConfigPath)) {
      const config = JSON.parse(fs.readFileSync(adminConfigPath, 'utf-8'));
      if (config.email) {
        adminEmail = config.email;
      }
    }
  } catch (err) {
    console.error('Failed to read admin.json:', err);
  }

  // Also support env var fallback
  if (process.env.ADMIN_EMAIL) {
    adminEmail = process.env.ADMIN_EMAIL;
  }

  return email.toLowerCase() === adminEmail.toLowerCase();
}

/**
 * Gets the current active session from cookies
 */
export async function getSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(SESSION_COOKIE_NAME);
  if (!cookie || !cookie.value) {
    return null;
  }
  try {
    return JSON.parse(decodeURIComponent(cookie.value)) as UserSession;
  } catch (error) {
    return null;
  }
}

/**
 * Sets a session cookie
 */
export async function setSession(session: UserSession): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, encodeURIComponent(JSON.stringify(session)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/'
  });
}

/**
 * Clears the session cookie
 */
export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Registers a new student and sets session
 */
export async function registerStudent(data: {
  fullName: string;
  email: string;
  mbaYear: string;
  specialization: string;
  preferredCareer: string;
  cgpa?: string;
}): Promise<{ success: boolean; error?: string; user?: UserSession }> {
  const db = readDB();

  // Check if student already exists
  const existing = db.students.find(s => s.email.toLowerCase() === data.email.toLowerCase());
  if (existing) {
    return { success: false, error: 'A user with this email already exists.' };
  }

  // Create new student record
  const newStudent: Student = {
    id: `stud_${Date.now()}`,
    email: data.email.toLowerCase(),
    fullName: data.fullName,
    mbaYear: data.mbaYear,
    specialization: data.specialization,
    preferredCareer: data.preferredCareer,
    cgpa: data.cgpa,
    createdAt: new Date().toISOString()
  };

  db.students.push(newStudent);
  writeDB(db);

  // Log activity
  logActivity(newStudent.id, newStudent.fullName, 'registration');

  // Create and set session
  const session: UserSession = {
    id: newStudent.id,
    email: newStudent.email,
    fullName: newStudent.fullName,
    role: 'student',
    specialization: newStudent.specialization
  };

  await setSession(session);
  logActivity(newStudent.id, newStudent.fullName, 'login');

  return { success: true, user: session };
}
