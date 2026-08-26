'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Compass, BookOpen, Sparkles, PlusCircle, ArrowRight, FileText, Download, Award, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';
import Header from '@/components/Header';

interface Assessment {
  id: string;
  status: 'started' | 'completed';
  personalInfo: {
    fullName: string;
    specialization: string;
    preferredCareer: string;
  };
  result?: {
    careerReadinessScore: number;
    careerMatchPercent: number;
    topCareers: string[];
    strengths: string[];
    weaknesses: string[];
    mentorSummary: string;
  };
  createdAt: string;
  completedAt?: string;
}

export default function Dashboard() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [loading, setLoading] = useState(true);
  const [pdfGeneratingId, setPdfGeneratingId] = useState<string | null>(null);

  useEffect(() => {
    async function initDashboard() {
      try {
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();
        if (!sessionData.session) {
          router.push('/auth/login');
          return;
        }
        if (sessionData.session.role === 'admin') {
          router.push('/auth/login?error=admin-not-allowed');
          return;
        }
        setSession(sessionData.session);

        const assRes = await fetch(`/api/db/assessments?studentId=${sessionData.session.id}`);
        const assData = await assRes.json();
        const serverAssessments = assData.assessments || [];

        let localAssessments: Assessment[] = [];
        try {
          const localStr = localStorage.getItem('cc_local_assessments');
          if (localStr) {
            localAssessments = JSON.parse(localStr);
          }
        } catch (e) {
          console.error('Failed to load local assessments:', e);
        }

        // Merge assessments prioritizing server records
        const mergedAssessments = [...serverAssessments];
        localAssessments.forEach(localItem => {
          if (!mergedAssessments.some(serverItem => serverItem.id === localItem.id)) {
            mergedAssessments.push(localItem);
          }
        });

        // Sort by date descending
        mergedAssessments.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setAssessments(mergedAssessments);
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }

    initDashboard();
  }, [router]);

  const downloadPDFReport = async (assId: string) => {
    setPdfGeneratingId(assId);
    try {
      // In a real browser view, we generate client-side PDF using jsPDF.
      // We will load the result details and draw a beautiful certificate & report structure
      const res = await fetch(`/api/db/assessments?id=${assId}`);
      let assessment = null;
      if (res.ok) {
        const data = await res.json();
        assessment = data.assessment;
      } else {
        // Fallback to localStorage
        const localAss = localStorage.getItem(`assessment_${assId}`);
        if (localAss) {
          assessment = JSON.parse(localAss);
        }
      }

      if (!assessment || !assessment.result) return;

      const { jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      const doc = new jsPDF() as any;
      const r = assessment.result;
      const info = assessment.personalInfo;

      // Styling parameters
      const violetColor = [139, 92, 246]; // #8b5cf6
      const darkColor = [18, 18, 20];

      // Page 1: Executive Summary Certificate
      doc.setFillColor(18, 18, 20); // Dark header bar
      doc.rect(0, 0, 210, 35, 'F');

      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('CAREER COMPASS AI REPORT', 15, 23);

      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text('MBA Placement Readiness Analytics', 15, 29);

      // Student Meta Info
      doc.setTextColor(50, 50, 50);
      doc.setFontSize(12);
      doc.setFont('Helvetica', 'bold');
      doc.text('Student Profile', 15, 50);
      doc.line(15, 52, 195, 52);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Name: ${info.fullName}`, 15, 60);
      doc.text(`Email: ${info.email}`, 15, 66);
      doc.text(`MBA Specialization: ${info.specialization}`, 110, 60);
      doc.text(`MBA Graduation Year: ${info.mbaYear}`, 110, 66);
      doc.text(`CGPA: ${info.cgpa || 'N/A'}`, 15, 72);
      doc.text(`Target Career: ${info.preferredCareer}`, 110, 72);

      // Score Metrics
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Career Compass Analytics', 15, 87);
      doc.line(15, 89, 195, 89);

      // Colored score boxes
      doc.setFillColor(243, 244, 246);
      doc.roundedRect(15, 95, 55, 28, 2, 2, 'F');
      doc.roundedRect(77, 95, 55, 28, 2, 2, 'F');
      doc.roundedRect(140, 95, 55, 28, 2, 2, 'F');

      doc.setTextColor(139, 92, 246); // Violet
      doc.setFontSize(20);
      doc.text(`${r.careerReadinessScore}%`, 42.5, 107, { align: 'center' });
      doc.text(`${r.careerMatchPercent}%`, 104.5, 107, { align: 'center' });
      doc.setTextColor(34, 197, 94); // Green
      doc.text(`${Math.max(r.techScore, r.aiScore, r.domainScore)}%`, 167.5, 107, { align: 'center' });

      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text('Readiness Score', 42.5, 117, { align: 'center' });
      doc.text('Career Compatibility', 104.5, 117, { align: 'center' });
      doc.text('Peak Competency', 167.5, 117, { align: 'center' });

      // Strengths & Weaknesses tables
      doc.setTextColor(50, 50, 50);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Core Strengths', 15, 137);
      doc.line(15, 139, 100, 139);
      doc.text('Identified Skill Gaps', 110, 137);
      doc.line(110, 139, 195, 139);

      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      let y = 146;
      r.strengths.forEach((str: string) => {
        doc.text(`[x] ${str}`, 15, y);
        y += 7;
      });

      y = 146;
      r.skillGaps.forEach((gap: string) => {
        doc.text(`[ ] ${gap}`, 110, y);
        y += 7;
      });

      // Mentor summary box
      doc.setFillColor(243, 244, 246);
      doc.roundedRect(15, 190, 180, 42, 2, 2, 'F');
      doc.setTextColor(18, 18, 20);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text('AI Career Mentor Executive Summary', 20, 198);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(9.5);
      const splitText = doc.splitTextToSize(r.mentorSummary, 170);
      doc.text(splitText, 20, 206);

      // Page footer
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('CONFIDENTIAL - Generated by Career Compass AI Engine', 105, 280, { align: 'center' });

      // Page 2: Action Roadmap
      doc.addPage();
      doc.setFillColor(18, 18, 20); // Dark header bar
      doc.rect(0, 0, 210, 35, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(18);
      doc.text('30/60/90-DAY PLACEMENT ROADMAP', 15, 23);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text('Target Path: ' + info.preferredCareer, 15, 29);

      doc.setTextColor(50, 50, 50);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(13);

      doc.text('Stage 1: Day 1 - 30 (Foundations)', 15, 55);
      doc.line(15, 57, 195, 57);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      let ry = 64;
      r.roadmap.day30.forEach((item: string) => {
        const lines = doc.splitTextToSize(`- ${item}`, 175);
        doc.text(lines, 15, ry);
        ry += (lines.length * 6);
      });

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(13);
      ry += 4;
      doc.text('Stage 2: Day 31 - 60 (Certifications & Projects)', 15, ry);
      doc.line(15, ry + 2, 195, ry + 2);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      ry += 9;
      r.roadmap.day60.forEach((item: string) => {
        const lines = doc.splitTextToSize(`- ${item}`, 175);
        doc.text(lines, 15, ry);
        ry += (lines.length * 6);
      });

      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(13);
      ry += 4;
      doc.text('Stage 3: Day 61 - 90 (Interview Readiness)', 15, ry);
      doc.line(15, ry + 2, 195, ry + 2);
      doc.setFont('Helvetica', 'normal');
      doc.setFontSize(10);
      ry += 9;
      r.roadmap.day90.forEach((item: string) => {
        const lines = doc.splitTextToSize(`- ${item}`, 175);
        doc.text(lines, 15, ry);
        ry += (lines.length * 6);
      });

      // Save PDF
      doc.save(`Career_Compass_AI_Report_${info.fullName.replace(/\s+/g, '_')}.pdf`);

      // Log report downloaded activity
      await fetch('/api/db/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: assessment.studentId, action: 'report_downloaded' }), // triggers audit trace
      });

    } catch (err) {
      console.error('Failed to generate report PDF:', err);
    } finally {
      setPdfGeneratingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Loading student profile...</p>
      </div>
    );
  }

  // Find latest completed assessment if any
  const completedAssessments = assessments.filter(a => a.status === 'completed');
  const latestCompleted = completedAssessments[0];
  const inProgressAssessment = assessments.find(a => a.status === 'started');

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden transition-colors duration-300 bg-background text-foreground">
      {/* Glow overlays */}
      <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/10" />
      <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/10" />

      <Header />

      <main className="flex-grow z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl glass-card relative overflow-hidden">
          <div className="space-y-1">
            <h1 className="font-serif text-3xl font-bold tracking-tight">Welcome, {session?.fullName}</h1>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" /> MBA Grad Class of {session?.mbaYear} &bull; Specializing in {session?.specialization}
            </p>
          </div>
          <div>
            {inProgressAssessment ? (
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/95 transition-all duration-200"
              >
                Continue Assessment
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/assessment"
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/95 transition-all duration-200"
              >
                <PlusCircle className="h-4 w-4" />
                Start Assessment
              </Link>
            )}
          </div>
        </div>

        {/* Roadmap Generator Promo Banner */}
        <div className="p-6 rounded-2xl glass-card bg-gradient-to-r from-violet-600/10 via-fuchsia-600/5 to-transparent border border-violet-500/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl text-center md:text-left">
            <h2 className="font-serif text-xl font-bold flex items-center gap-2 justify-center md:justify-start">
              <Sparkles className="h-5 w-5 text-primary" /> Personalized 30-60-90 Day Learning Roadmap
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Don't limit yourself to static curricula. Generate a dynamic, week-by-week learning pathway with tools, mini-projects, resources, and certifications tailored to your experience, skill level, and target career role.
            </p>
          </div>
          <Link
            href="/roadmap"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary/95 px-5 py-2.5 text-xs font-semibold text-primary-foreground shadow transition-all shrink-0"
          >
            Launch Roadmap Builder <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Core Readiness Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main summary panel */}
          <div className="lg:col-span-8 space-y-6">
            {latestCompleted ? (
              <div className="p-6 rounded-2xl glass-card space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" /> Career Readiness Assessment Status
                  </h2>
                  <span className="text-xs bg-green-500/10 border border-green-500/20 text-green-400 font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle className="h-3.5 w-3.5" /> Evaluated
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Gauge */}
                  <div className="flex flex-col items-center justify-center p-4 border border-white/5 rounded-xl bg-background/30 text-center">
                    <div className="relative flex items-center justify-center h-28 w-28 rounded-full border-4 border-dashed border-white/10">
                      <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-[spin_10s_linear_infinite]" />
                      <div className="text-center">
                        <span className="text-3xl font-bold text-foreground">{latestCompleted.result?.careerReadinessScore}%</span>
                      </div>
                    </div>
                    <span className="text-sm font-semibold mt-3 text-foreground">Readiness Score</span>
                  </div>

                  {/* Career recommendation */}
                  <div className="space-y-2 flex flex-col justify-center">
                    <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Target Job Match</span>
                    <h3 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400">
                      {latestCompleted.personalInfo.preferredCareer}
                    </h3>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-white/5 h-2 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: `${latestCompleted.result?.careerMatchPercent}%` }} />
                      </div>
                      <span className="text-xs font-semibold">{latestCompleted.result?.careerMatchPercent}% Match</span>
                    </div>
                  </div>

                  {/* Quick stats / Recommended */}
                  <div className="space-y-3 flex flex-col justify-center border-t md:border-t-0 md:border-l border-white/5 md:pl-6">
                    <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Top Recommended paths</span>
                    <div className="space-y-1">
                      {latestCompleted.result?.topCareers.map((c, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-foreground">
                          <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                          <span>{c}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mentor Summary */}
                <div className="p-4 rounded-xl border border-white/5 bg-background/20 space-y-2">
                  <h4 className="text-xs text-muted-foreground uppercase font-bold tracking-wider flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-primary" /> AI Career Mentor Summary
                  </h4>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {latestCompleted.result?.mentorSummary}
                  </p>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link
                    href={`/assessment/result/${latestCompleted.id}`}
                    className="inline-flex items-center gap-2 rounded-lg bg-secondary border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary/80 transition-all duration-200"
                  >
                    <FileText className="h-4 w-4" />
                    View Detailed Report
                  </Link>
                  <button
                    onClick={() => downloadPDFReport(latestCompleted.id)}
                    disabled={pdfGeneratingId === latestCompleted.id}
                    className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all duration-200 shadow-md shadow-primary/10 disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {pdfGeneratingId === latestCompleted.id ? 'Generating PDF...' : 'Download Report PDF'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 rounded-2xl glass-card text-center space-y-4 border border-dashed border-white/10">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-violet-500/10 text-violet-400">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="font-serif text-xl font-bold">Assess Your Placement Readiness</h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto">
                  Take the Career Compass Assessment to check your MBA specialization competency, tool rankings, and receive professional 30/60/90 action plans.
                </p>
                <Link
                  href="/assessment"
                  className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 shadow-md transition-all mt-2"
                >
                  Start Assessment Now
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}

            {/* Assessment History list */}
            {assessments.length > 0 && (
              <div className="p-6 rounded-2xl glass-card space-y-4">
                <h3 className="font-serif text-lg font-bold">Assessment History</h3>
                <div className="divide-y divide-white/5">
                  {assessments.map((ass) => (
                    <div key={ass.id} className="py-4 flex items-center justify-between gap-4 first:pt-0 last:pb-0">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm">Target: {ass.personalInfo.preferredCareer}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded font-semibold border ${ass.status === 'completed' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400'}`}>
                            {ass.status}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Taken on {new Date(ass.createdAt).toLocaleDateString()} at {new Date(ass.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        {ass.status === 'completed' ? (
                          <>
                            <span className="text-sm font-bold text-primary">{ass.result?.careerReadinessScore}% score</span>
                            <Link href={`/assessment/result/${ass.id}`} className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all">
                              <FileText className="h-4.5 w-4.5" />
                            </Link>
                            <button
                              onClick={() => downloadPDFReport(ass.id)}
                              disabled={pdfGeneratingId === ass.id}
                              className="p-2 hover:bg-secondary rounded-lg text-muted-foreground hover:text-foreground transition-all disabled:opacity-50"
                            >
                              <Download className="h-4.5 w-4.5" />
                            </button>
                          </>
                        ) : (
                          <Link
                            href="/assessment"
                            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1"
                          >
                            Resume <ArrowRight className="h-3 w-3" />
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar profile overview */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 rounded-2xl glass-card space-y-4">
              <h3 className="font-serif text-lg font-bold border-b border-white/5 pb-2">Student Profile</h3>
              <div className="space-y-4">
                <div className="space-y-0.5">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Full Name</span>
                  <p className="text-sm font-semibold">{session?.fullName}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Email Address</span>
                  <p className="text-sm font-semibold text-muted-foreground break-all">{session?.email}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Specialization</span>
                  <p className="text-sm font-semibold text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-indigo-400 font-bold">{session?.specialization}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Default Preferred Career</span>
                  <p className="text-sm font-semibold">{session?.preferredCareer}</p>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-2xl glass-card space-y-3 bg-gradient-to-br from-violet-950/20 to-indigo-950/20 border border-violet-500/10">
              <h4 className="font-semibold text-sm flex items-center gap-1.5">
                <Sparkles className="h-4.5 w-4.5 text-primary" /> Placement Cell Support
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your college placement cell has configured benchmarks for top consulting, finance, and product roles. Keep your profile updated and download reports to share with your advisor during counseling.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
