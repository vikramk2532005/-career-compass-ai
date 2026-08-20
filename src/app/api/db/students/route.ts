import { NextResponse } from 'next/server';
import { readDB, writeDB, Student, logActivity } from '@/lib/db';
import { getSession } from '@/lib/auth';

// GET students list with filtering & search
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search')?.toLowerCase() || '';
    const spec = searchParams.get('specialization') || '';
    const career = searchParams.get('career') || '';
    const id = searchParams.get('id') || '';

    const db = readDB();

    // If id is provided, get specific student
    if (id) {
      const student = db.students.find(s => s.id === id);
      if (!student) {
        return NextResponse.json({ error: 'Student not found' }, { status: 404 });
      }
      return NextResponse.json({ student });
    }

    // Filter students
    let filtered = db.students;

    if (search) {
      filtered = filtered.filter(s =>
        s.fullName.toLowerCase().includes(search) ||
        s.email.toLowerCase().includes(search) ||
        (s.preferredCareer && s.preferredCareer.toLowerCase().includes(search))
      );
    }

    if (spec) {
      filtered = filtered.filter(s => s.specialization === spec);
    }

    if (career) {
      filtered = filtered.filter(s => s.preferredCareer === career);
    }

    // Sort by latest created
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json({ students: filtered });
  } catch (error) {
    console.error('Students GET API error:', error);
    return NextResponse.json({ error: 'Failed to fetch student data.' }, { status: 500 });
  }
}

// POST add or update student
export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { id, fullName, email, mbaYear, specialization, preferredCareer, cgpa } = data;

    if (!fullName || !email || !mbaYear || !specialization || !preferredCareer) {
      return NextResponse.json({ error: 'All primary fields are required.' }, { status: 400 });
    }

    const db = readDB();

    // If id exists, it is an Edit Student action
    if (id) {
      const index = db.students.findIndex(s => s.id === id);
      if (index === -1) {
        return NextResponse.json({ error: 'Student not found for updating.' }, { status: 404 });
      }

      // Update fields
      db.students[index] = {
        ...db.students[index],
        fullName,
        email: email.toLowerCase(),
        mbaYear,
        specialization,
        preferredCareer,
        cgpa
      };
      writeDB(db);
      logActivity(id, fullName, 'profile_updated');

      return NextResponse.json({ success: true, student: db.students[index] });
    } else {
      // Add Student action
      // Check if email already exists
      const existing = db.students.find(s => s.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        return NextResponse.json({ error: 'Email already exists.' }, { status: 400 });
      }

      const newId = `stud_${Date.now()}`;
      const newStudent: Student = {
        id: newId,
        email: email.toLowerCase(),
        fullName,
        mbaYear,
        specialization,
        preferredCareer,
        cgpa,
        createdAt: new Date().toISOString()
      };

      db.students.push(newStudent);
      writeDB(db);
      logActivity(newId, fullName, 'registration');

      return NextResponse.json({ success: true, student: newStudent });
    }
  } catch (error) {
    console.error('Students POST API error:', error);
    return NextResponse.json({ error: 'Failed to modify student record.' }, { status: 500 });
  }
}

// DELETE student - strictly admin-only
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Student ID is required.' }, { status: 400 });
    }

    // Verify session is admin
    const session = await getSession();
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'Access Denied. Only administrators can delete records.' }, { status: 403 });
    }

    const db = readDB();
    const student = db.students.find(s => s.id === id);

    if (!student) {
      return NextResponse.json({ error: 'Student not found.' }, { status: 404 });
    }

    // Remove student
    db.students = db.students.filter(s => s.id !== id);

    // Also remove their assessments to keep database clean
    db.assessments = db.assessments.filter(a => a.studentId !== id);

    writeDB(db);

    return NextResponse.json({ success: true, message: 'Student and related assessments successfully deleted.' });
  } catch (error) {
    console.error('Students DELETE API error:', error);
    return NextResponse.json({ error: 'Failed to delete student.' }, { status: 500 });
  }
}
