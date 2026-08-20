import { NextResponse } from 'next/server';
import { readDB, writeDB, Assessment, logActivity } from '@/lib/db';
import { runAIEngine } from '@/lib/ai-engine';
import { getSession } from '@/lib/auth';

// GET assessments list or single assessment
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id') || '';
    const studentId = searchParams.get('studentId') || '';

    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized session.' }, { status: 401 });
    }

    const db = readDB();

    // If specific assessment ID is requested
    if (id) {
      const assessment = db.assessments.find(a => a.id === id);
      if (!assessment) {
        return NextResponse.json({ error: 'Assessment not found.' }, { status: 404 });
      }

      // Students can only see their own assessments
      if (session.role === 'student' && assessment.studentId !== session.id) {
        return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
      }

      return NextResponse.json({ assessment });
    }

    // If student ID is requested
    if (studentId) {
      if (session.role === 'student' && studentId !== session.id) {
        return NextResponse.json({ error: 'Access Denied.' }, { status: 403 });
      }

      const list = db.assessments.filter(a => a.studentId === studentId);
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      return NextResponse.json({ assessments: list });
    }

    // Admins can see all assessments
    if (session.role === 'admin') {
      return NextResponse.json({ assessments: db.assessments });
    }

    return NextResponse.json({ error: 'Parameters missing.' }, { status: 400 });
  } catch (error) {
    console.error('Assessments GET error:', error);
    return NextResponse.json({ error: 'Failed to retrieve assessment data.' }, { status: 500 });
  }
}

// POST create/submit assessment
export async function POST(request: Request) {
  try {
    const session = await getSession();
    if (!session || session.role !== 'student') {
      return NextResponse.json({ error: 'Only registered students can submit assessments.' }, { status: 401 });
    }

    const body = await request.json();
    const { personalInfo, experience, techSkills, aiSkills, profSkills, domainSkills, status } = body;

    if (!personalInfo || !experience || !techSkills || !aiSkills || !profSkills || !domainSkills) {
      return NextResponse.json({ error: 'Incomplete assessment details.' }, { status: 400 });
    }

    const db = readDB();
    const newId = `ass_${Date.now()}`;

    const newAssessment: Assessment = {
      id: newId,
      studentId: session.id,
      status: status || 'completed',
      personalInfo,
      experience,
      techSkills,
      aiSkills,
      profSkills,
      domainSkills,
      createdAt: new Date().toISOString()
    };

    // If status is completed, analyze profile using AI engine
    if (newAssessment.status === 'completed') {
      const result = await runAIEngine(newAssessment);
      newAssessment.result = result;
      newAssessment.completedAt = new Date().toISOString();

      db.assessments.push(newAssessment);
      writeDB(db);

      // Audit logs
      logActivity(session.id, session.fullName, 'assessment_completed');
      logActivity(session.id, session.fullName, 'report_generated');

      return NextResponse.json({ success: true, id: newId, result });
    } else {
      // In-progress save (started)
      newAssessment.status = 'started';
      db.assessments.push(newAssessment);
      writeDB(db);

      logActivity(session.id, session.fullName, 'assessment_started');

      return NextResponse.json({ success: true, id: newId });
    }
  } catch (error) {
    console.error('Assessments POST error:', error);
    return NextResponse.json({ error: 'Failed to process assessment submission.' }, { status: 500 });
  }
}
