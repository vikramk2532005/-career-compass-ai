'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Compass, Download, ArrowLeft, Award, CheckCircle, Sparkles, AlertTriangle, ShieldCheck, ChevronRight, RefreshCw, BarChart2, Map, Brain, CalendarDays, Mail } from 'lucide-react';
import Header from '@/components/Header';
import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import EmailPopup from '@/components/EmailPopup';
import { generateCareerPlan, type CareerPlan } from '@/lib/career-plan-engine';
import { type AptitudeResult } from '@/lib/aptitude-engine';

interface AssessmentResult {
  careerReadinessScore: number;
  careerMatchPercent: number;
  topCareers: string[];
  strengths: string[];
  weaknesses: string[];
  skillGaps: string[];
  areasForImprovement: string[];
  techScore: number;
  aiScore: number;
  profScore: number;
  domainScore: number;
  roadmap: {
    day30: string[];
    day60: string[];
    day90: string[];
  };
  mentorSummary: string;
}

export default function AssessmentResultPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [pdfGenerating, setPdfGenerating] = useState(false);
  const [aptitudeResult, setAptitudeResult] = useState<AptitudeResult | null>(null);
  const [careerPlan, setCareerPlan] = useState<CareerPlan | null>(null);
  const [emailPopupOpen, setEmailPopupOpen] = useState(false);
  const [planType, setPlanType] = useState<'free' | 'premium'>('free');
  const [activePlanDay, setActivePlanDay] = useState<number | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    async function loadResult() {
      if (!id) return;
      try {
        const res = await fetch(`/api/db/assessments?id=${id}`);
        if (res.ok) {
          const data = await res.json();
          setAssessment(data.assessment);
        } else {
          // Fallback to localStorage for serverless deployments
          const localAss = localStorage.getItem(`assessment_${id}`);
          if (localAss) {
            setAssessment(JSON.parse(localAss));
          } else {
            router.push('/dashboard');
            return;
          }
        }
      } catch (err) {
        console.error('Error fetching assessment result:', err);
        const localAss = localStorage.getItem(`assessment_${id}`);
        if (localAss) {
          setAssessment(JSON.parse(localAss));
        } else {
          router.push('/dashboard');
        }
      } finally {
        setLoading(false);
      }
    }
    loadResult();
  }, [id, router]);

  // Load aptitude result from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('aptitude_result');
      if (stored) setAptitudeResult(JSON.parse(stored));
    } catch { /* ignore */ }
  }, []);

  // Generate career plan once assessment is loaded
  useEffect(() => {
    if (assessment?.result && assessment?.personalInfo) {
      const r = assessment.result;
      const aptPct = aptitudeResult?.percentage ?? 50;
      const plan = generateCareerPlan(
        assessment.personalInfo.preferredCareer,
        aptPct,
        r.careerReadinessScore,
        r.skillGaps ?? [],
        r.strengths ?? []
      );
      setCareerPlan(plan);
      // Auto-show email popup after 2 seconds
      const timer = setTimeout(() => setEmailPopupOpen(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [assessment, aptitudeResult]);

  const downloadPDF = async () => {
    if (!assessment || !assessment.result) return;
    setPdfGenerating(true);
    try {
      const { jsPDF } = await import('jspdf');
      await import('jspdf-autotable');
      const doc = new jsPDF() as any;
      const r = assessment.result;
      const info = assessment.personalInfo;

      // Executive header
      doc.setFillColor(18, 18, 20);
      doc.rect(0, 0, 210, 35, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('CAREER COMPASS AI REPORT', 15, 23);
      doc.setFontSize(10);
      doc.setFont('Helvetica', 'normal');
      doc.text('MBA Placement Readiness Analytics', 15, 29);

      // Student Profile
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

      // Analytics
      doc.setFont('Helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Career Compass Analytics', 15, 87);
      doc.line(15, 89, 195, 89);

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

      // Strengths & Gaps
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

      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text('CONFIDENTIAL - Generated by Career Compass AI Engine', 105, 280, { align: 'center' });

      // Page 2: Roadmap
      doc.addPage();
      doc.setFillColor(18, 18, 20);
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

      doc.save(`Career_Compass_AI_Report_${info.fullName.replace(/\s+/g, '_')}.pdf`);

    } catch (err) {
      console.error(err);
    } finally {
      setPdfGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Generating compass matrices...</p>
      </div>
    );
  }

  if (!assessment || !assessment.result) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground p-6 text-center">
        <AlertTriangle className="h-12 w-12 text-yellow-500 mb-4 animate-bounce" />
        <h2 className="font-serif text-2xl font-bold mb-2">Report Not Found</h2>
        <p className="text-muted-foreground text-sm max-w-sm mb-6">
          This assessment has not been completed yet or does not have an AI evaluation report.
        </p>
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const r = assessment.result as AssessmentResult;
  const info = assessment.personalInfo;

  // Combined overall score including aptitude
  const aptPct = aptitudeResult?.percentage ?? null;
  const combinedScore = aptPct !== null
    ? Math.round((r.careerReadinessScore * 0.65) + (aptPct * 0.35))
    : r.careerReadinessScore;

  const dayTypeColors: Record<string, string> = {
    Learning: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    Practice: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
    Project: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    Assessment: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    Networking: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    Resume: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20',
  };

  // Format chart data
  const chartData = [
    { subject: 'Technology', score: r.techScore, fullMark: 100 },
    { subject: 'AI Skills', score: r.aiScore, fullMark: 100 },
    { subject: 'Professional', score: r.profScore, fullMark: 100 },
    { subject: 'Domain Knowledge', score: r.domainScore, fullMark: 100 }
  ];

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden transition-colors duration-300 bg-background text-foreground">
      {/* Mesh Glows */}
      <div className="bg-mesh-glow top-0 right-0 bg-violet-600/10" />
      <div className="bg-mesh-glow bottom-0 left-0 bg-indigo-600/10" />

      <Header />

      {/* Email Popup */}
      <EmailPopup
        isOpen={emailPopupOpen}
        onClose={() => setEmailPopupOpen(false)}
        plan={planType}
        studentName={info?.fullName}
        career={info?.preferredCareer}
      />

      <main className="flex-grow z-10 max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Back Link & Title */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/dashboard"
            className="flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground transition-all"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setPlanType('free'); setEmailPopupOpen(true); }}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary/80 transition-all"
            >
              <Mail className="h-4 w-4" /> Email Report
            </button>
            <button
              onClick={downloadPDF}
              disabled={pdfGenerating}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
            >
              <Download className="h-4.5 w-4.5" />
              {pdfGenerating ? 'Generating PDF...' : 'Download Executive Report'}
            </button>
          </div>
        </div>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Score dials and Skill Grid */}
          <div className="lg:col-span-8 space-y-6">
            {/* Header score panel - Now Combined Evaluation */}
            <div className="p-6 rounded-2xl glass-card space-y-4">
              <h2 className="font-serif text-lg font-bold flex items-center gap-2">
                <Award className="h-5 w-5 text-primary" /> Overall Combined Evaluation
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Combined Score */}
                <div className="flex flex-col items-center justify-center text-center p-4 border border-white/5 rounded-xl bg-background/20">
                  <div className="relative h-24 w-24 rounded-full border-4 border-dashed border-white/10 flex items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-[spin_8s_linear_infinite]" />
                    <span className="text-3xl font-bold text-foreground">{combinedScore}%</span>
                  </div>
                  <span className="text-xs font-semibold mt-2 text-foreground">Combined Score</span>
                  {aptPct !== null && <span className="text-[10px] text-muted-foreground">(Career 65% + Aptitude 35%)</span>}
                </div>

                {/* Score Breakdown */}
                <div className="space-y-3 flex flex-col justify-center">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Career Readiness</span>
                      <span className="font-bold">{r.careerReadinessScore}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full"><div className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 rounded-full" style={{ width: `${r.careerReadinessScore}%` }} /></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Aptitude Score</span>
                      <span className="font-bold">{aptPct !== null ? `${aptPct}%` : 'Not taken'}</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full"><div className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full" style={{ width: `${aptPct ?? 0}%` }} /></div>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Career Match</span>
                      <span className="font-bold">{r.careerMatchPercent}%</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full"><div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full" style={{ width: `${r.careerMatchPercent}%` }} /></div>
                  </div>
                </div>

                {/* Top Roles */}
                <div className="space-y-2 flex flex-col justify-center border-t md:border-t-0 md:border-l border-white/5 md:pl-4">
                  <span className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Top Recommended Roles</span>
                  <div className="space-y-1.5">
                    {r.topCareers.map((c, idx) => (
                      <span key={idx} className="flex items-center gap-1.5 text-xs font-semibold">
                        <Award className="h-3 w-3 text-primary" /> {c}
                      </span>
                    ))}
                  </div>
                  {aptPct === null && (
                    <Link href="/aptitude" className="mt-2 text-xs text-primary hover:underline font-semibold flex items-center gap-1">
                      <Brain className="h-3 w-3" /> Take Aptitude Test
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Recharts Skill Matrix Chart */}
            <div className="p-6 rounded-2xl glass-card space-y-4">
              <h3 className="font-serif text-lg font-bold flex items-center gap-2">
                <BarChart2 className="h-5 w-5 text-primary" /> Competency Vector Mapping
              </h3>
              <div className="h-72 w-full flex items-center justify-center">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                      <PolarGrid stroke="rgba(255,255,255,0.06)" />
                      <PolarAngleAxis dataKey="subject" stroke="#a1a1aa" fontSize={11} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="rgba(255,255,255,0.1)" />
                      <Radar
                        name="Student Score"
                        dataKey="score"
                        stroke="#8b5cf6"
                        fill="#8b5cf6"
                        fillOpacity={0.25}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full w-full rounded-xl bg-white/5 animate-pulse" />
                )}
              </div>
            </div>

            {/* Strengths & Weaknesses Columns */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-6 rounded-2xl glass-card border-green-500/10 space-y-4">
                <h3 className="font-serif text-lg font-bold text-green-400 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5" /> Core Strengths
                </h3>
                <div className="space-y-2">
                  {r.strengths.map((str, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm text-muted-foreground p-2 rounded-lg bg-green-500/5 border border-green-500/10">
                      <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                      <span className="font-medium text-foreground">{str}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 rounded-2xl glass-card border-yellow-500/10 space-y-4">
                <h3 className="font-serif text-lg font-bold text-yellow-400 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" /> Identified Skill Gaps
                </h3>
                <div className="space-y-2">
                  {r.skillGaps.map((gap, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 text-sm text-muted-foreground p-2 rounded-lg bg-yellow-500/5 border border-yellow-500/10">
                      <ChevronRight className="h-4 w-4 text-yellow-500 shrink-0" />
                      <span className="font-medium text-foreground">{gap}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Roadmap */}
            <div className="p-6 rounded-2xl glass-card space-y-6">
              <h3 className="font-serif text-lg font-bold flex items-center gap-2">
                <Map className="h-5 w-5 text-primary" /> 30/60/90-Day Learning Roadmap
              </h3>
              <div className="space-y-6 relative before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-white/5">
                {/* 30 Day */}
                <div className="flex gap-4 relative">
                  <div className="h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center font-bold text-sm shrink-0 z-10 bg-[#09090b]">
                    30D
                  </div>
                  <div className="space-y-2 pt-1">
                    <h4 className="font-semibold text-foreground text-sm">Phase 1: Foundations & Quick Wins</h4>
                    <div className="space-y-1.5">
                      {r.roadmap.day30.map((item, idx) => (
                        <p key={idx} className="text-xs text-muted-foreground leading-relaxed">&bull; {item}</p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 60 Day */}
                <div className="flex gap-4 relative">
                  <div className="h-12 w-12 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center font-bold text-sm shrink-0 z-10 bg-[#09090b]">
                    60D
                  </div>
                  <div className="space-y-2 pt-1">
                    <h4 className="font-semibold text-foreground text-sm">Phase 2: Validation & Certifications</h4>
                    <div className="space-y-1.5">
                      {r.roadmap.day60.map((item, idx) => (
                        <p key={idx} className="text-xs text-muted-foreground leading-relaxed">&bull; {item}</p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 90 Day */}
                <div className="flex gap-4 relative">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center font-bold text-sm shrink-0 z-10 bg-[#09090b]">
                    90D
                  </div>
                  <div className="space-y-2 pt-1">
                    <h4 className="font-semibold text-foreground text-sm">Phase 3: Networking & Placement Ready</h4>
                    <div className="space-y-1.5">
                      {r.roadmap.day90.map((item, idx) => (
                        <p key={idx} className="text-xs text-muted-foreground leading-relaxed">&bull; {item}</p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Profile card, Aptitude Panel, Mentor Summary, 30-Day Plan */}
          <div className="lg:col-span-4 space-y-6">
            {/* Mentor Summary panel */}
            <div className="p-6 rounded-2xl glass-card space-y-4 border border-violet-500/10 bg-gradient-to-br from-violet-950/20 to-indigo-950/20">
              <h3 className="font-serif text-lg font-bold flex items-center gap-1.5">
                <Sparkles className="h-5 w-5 text-primary" /> Career Mentor AI
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {r.mentorSummary}
              </p>
              <div className="h-px bg-white/10" />
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center text-white">
                  <Compass className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold">Placement cell system</h4>
                  <p className="text-[10px] text-muted-foreground">Calibrated for elite recruiters</p>
                </div>
              </div>
            </div>

            {/* Aptitude Score Panel */}
            {aptitudeResult ? (
              <div className="p-6 rounded-2xl glass-card space-y-4 border border-amber-500/10">
                <h3 className="font-serif text-lg font-bold flex items-center gap-1.5">
                  <Brain className="h-5 w-5 text-amber-400" /> Aptitude Evaluation
                </h3>
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-amber-400">{aptitudeResult.percentage}%</div>
                    <div className="text-[10px] text-muted-foreground mt-0.5">Score</div>
                  </div>
                  <div className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                    aptitudeResult.level === 'Excellent' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                    aptitudeResult.level === 'Good' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                    aptitudeResult.level === 'Moderate' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                    'bg-red-500/10 text-red-400 border-red-500/20'
                  }`}>{aptitudeResult.level}</div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                    <div className="font-bold text-emerald-400">{aptitudeResult.correct}</div>
                    <div className="text-muted-foreground">Correct</div>
                  </div>
                  <div className="p-2 rounded-lg bg-red-500/5 border border-red-500/10">
                    <div className="font-bold text-red-400">{aptitudeResult.incorrect}</div>
                    <div className="text-muted-foreground">Wrong</div>
                  </div>
                  <div className="p-2 rounded-lg bg-white/5 border border-white/10">
                    <div className="font-bold">{aptitudeResult.totalQuestions}</div>
                    <div className="text-muted-foreground">Total</div>
                  </div>
                </div>
                <Link href="/aptitude" className="text-xs text-primary hover:underline font-semibold">Retake Aptitude Test →</Link>
              </div>
            ) : (
              <div className="p-5 rounded-2xl glass-card border border-dashed border-amber-500/20 text-center space-y-2">
                <Brain className="h-6 w-6 text-amber-400 mx-auto" />
                <p className="text-sm font-semibold">Aptitude Not Evaluated</p>
                <p className="text-xs text-muted-foreground">Take the aptitude test to see your combined evaluation score.</p>
                <Link href="/aptitude" className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600/20 border border-amber-600/30 text-amber-400 px-4 py-2 text-xs font-semibold hover:bg-amber-600/30 transition-all">
                  <Brain className="h-3.5 w-3.5" /> Take Aptitude Test
                </Link>
              </div>
            )}

            {/* Profile specifications */}
            <div className="p-6 rounded-2xl glass-card space-y-4">
              <h3 className="font-serif text-lg font-bold border-b border-white/5 pb-2">Academic Profile</h3>
              <div className="space-y-3.5">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Candidate Name</span>
                  <p className="text-sm font-semibold">{info.fullName}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">MBA Major</span>
                  <p className="text-sm font-semibold">{info.specialization}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">MBA Year</span>
                  <p className="text-sm font-semibold">{info.mbaYear}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Academic Grade</span>
                  <p className="text-sm font-semibold">{info.cgpa ? `${info.cgpa} CGPA` : 'N/A'}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Internships Count</span>
                  <p className="text-sm font-semibold">{assessment.experience?.internshipCount ?? 0} Summer Project(s)</p>
                </div>
              </div>
            </div>

            {/* Email Report CTA */}
            <div className="p-5 rounded-2xl glass-card border border-primary/10 bg-gradient-to-br from-violet-600/5 to-indigo-600/5 space-y-3">
              <h4 className="font-semibold text-sm flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> Get Report in Inbox</h4>
              <div className="flex gap-2">
                <button
                  onClick={() => { setPlanType('free'); setEmailPopupOpen(true); }}
                  className="flex-1 text-xs font-semibold rounded-lg border border-border bg-secondary py-2 hover:bg-secondary/80 transition-all"
                >
                  Free Plan
                </button>
                <button
                  onClick={() => { setPlanType('premium'); setEmailPopupOpen(true); }}
                  className="flex-1 text-xs font-semibold rounded-lg bg-primary text-primary-foreground py-2 hover:bg-primary/95 transition-all shadow-md"
                >
                  ✨ Premium Plan
                </button>
              </div>
            </div>

            {/* VKRT Logo Footer */}
            <div className="flex items-center justify-center gap-3 pt-2 opacity-60">
              <img src="/vkrt-logo.png" alt="VKRT" className="h-8 w-auto" />
              <span className="text-xs text-muted-foreground">Career Compass AI by Vikram</span>
            </div>
          </div>
        </div>

        {/* 30-Day Personalized Career Plan Section */}
        {careerPlan && (
          <div className="p-6 rounded-2xl glass-card space-y-6 border border-primary/5">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <h2 className="font-serif text-xl font-bold flex items-center gap-2">
                <CalendarDays className="h-5 w-5 text-primary" /> Personalized 30-Day Career Plan
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Career: <span className="font-semibold text-foreground">{careerPlan.career}</span></span>
                <button
                  onClick={() => { setPlanType('premium'); setEmailPopupOpen(true); }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/20 text-primary px-3 py-1.5 text-xs font-semibold hover:bg-primary/20 transition-all"
                >
                  <Mail className="h-3.5 w-3.5" /> Email Full Plan
                </button>
              </div>
            </div>

            {/* Weekly Goals */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
              {careerPlan.weeklyGoals.map((goal, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-white/3 border border-white/5 space-y-1">
                  <div className="text-xs font-bold text-primary">Week {idx + 1}</div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">{goal.replace(/^Week \d+: /, '')}</p>
                </div>
              ))}
            </div>

            {/* Day-by-day Activities */}
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Daily Activities</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {careerPlan.days.map((day) => (
                  <button
                    key={day.day}
                    onClick={() => setActivePlanDay(activePlanDay === day.day ? null : day.day)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      activePlanDay === day.day
                        ? 'border-primary/40 bg-primary/5'
                        : 'border-white/5 bg-background/20 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary text-xs font-bold shrink-0">D{day.day}</span>
                        <span className="text-sm font-semibold">{day.title}</span>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${dayTypeColors[day.type]}`}>{day.type}</span>
                    </div>
                    {activePlanDay === day.day && (
                      <p className="mt-2 text-xs text-muted-foreground leading-relaxed pl-9">{day.activity}</p>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Final Goal */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
              <span className="text-xs font-bold text-primary uppercase tracking-wider">Final 30-Day Goal</span>
              <p className="text-sm text-muted-foreground mt-1">{careerPlan.finalGoal}</p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
