import { NextResponse } from 'next/server';
import { registerStudent } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const { fullName, email, mbaYear, specialization, preferredCareer, cgpa } = data;

    if (!fullName || !email || !mbaYear || !specialization || !preferredCareer) {
      return NextResponse.json({ error: 'All fields are required.' }, { status: 400 });
    }

    const result = await registerStudent({
      fullName,
      email,
      mbaYear,
      specialization,
      preferredCareer,
      cgpa
    });

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({ success: true, user: result.user });
  } catch (error) {
    console.error('Registration API error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during registration.' }, { status: 500 });
  }
}
