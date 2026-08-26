'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Compass, ArrowLeft, ArrowRight, Sparkles, Brain, Check, RefreshCw, BarChart2, Star } from 'lucide-react';
import Header from '@/components/Header';

interface Question {
  id: string;
  text: string;
}

export default function AssessmentFlow() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitPhase, setSubmitPhase] = useState(0);
  const [session, setSession] = useState<any>(null);

  // Form State
  const [personalInfo, setPersonalInfo] = useState({
    fullName: '',
    email: '',
    mbaYear: '2026',
    specialization: 'Finance',
    cgpa: '',
    preferredCareer: 'Finance',
  });

  const [experience, setExperience] = useState({
    internshipCount: 0,
    internshipDetails: '',
    workExperience: '',
    liveProjects: '',
    certificationsCount: 0,
    certificationNames: '',
    workshops: '',
    leadershipRoles: '',
    competitions: '',
  });

  // Competency Skills Ratings (default: 3 out of 5)
  const [techSkills, setTechSkills] = useState<Record<string, number>>({
    'Excel': 3, 'Power BI': 3, 'Tableau': 3, 'SQL': 3, 'Python': 3, 'SAP': 3, 'Oracle': 3, 'Salesforce': 3, 'Microsoft Office': 3
  });

  const [aiSkills, setAiSkills] = useState<Record<string, number>>({
    'ChatGPT': 3, 'Copilot': 3, 'Gemini': 3, 'Claude': 3, 'Prompt Engineering': 3, 'AI Research': 3, 'AI Data Analysis': 3, 'AI Report Writing': 3, 'AI Presentation': 3
  });

  const [profSkills, setProfSkills] = useState<Record<string, number>>({
    'Communication': 3, 'Leadership': 3, 'Teamwork': 3, 'Critical Thinking': 3, 'Problem Solving': 3, 'Decision Making': 3, 'Adaptability': 3, 'Emotional Intelligence': 3, 'Creativity': 3, 'Negotiation': 3, 'Time Management': 3, 'Professionalism': 3
  });

  // Dynamic Specialization questions
  const [specializationQuestions, setSpecializationQuestions] = useState<Question[]>([]);
  const [domainSkills, setDomainSkills] = useState<Record<string, number>>({});

  // Fetch session & configuration details
  useEffect(() => {
    async function loadAssessment() {
      try {
        const sessionRes = await fetch('/api/auth/session');
        const sessionData = await sessionRes.json();

        if (!sessionData.session) {
          router.push('/auth/login');
          return;
        }

        setSession(sessionData.session);
        setPersonalInfo(prev => ({
          ...prev,
          fullName: sessionData.session.fullName,
          email: sessionData.session.email,
          specialization: sessionData.session.specialization,
          preferredCareer: sessionData.session.preferredCareer
        }));

        // Load questions
        const settingsRes = await fetch('/api/db/settings');
        const settingsData = await settingsRes.json();
        const spec = sessionData.session.specialization || 'Finance';

        const questions = settingsData.settings?.questions?.[spec] || [];
        setSpecializationQuestions(questions);

        // Seed domain rating states
        const initialDomain: Record<string, number> = {};
        questions.forEach((q: Question) => {
          initialDomain[q.id] = 3;
        });
        setDomainSkills(initialDomain);

      } catch (err) {
        console.error('Failed to initialize assessment:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAssessment();
  }, [router]);

  // Handle dynamic question sync on specialization change
  const syncSpecializationQuestions = async (newSpec: string) => {
    try {
      const settingsRes = await fetch('/api/db/settings');
      const settingsData = await settingsRes.json();
      const questions = settingsData.settings?.questions?.[newSpec] || [];
      setSpecializationQuestions(questions);

      const initialDomain: Record<string, number> = {};
      questions.forEach((q: Question) => {
        initialDomain[q.id] = 3;
      });
      setDomainSkills(initialDomain);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePersonalChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setPersonalInfo(prev => ({ ...prev, [name]: value }));

    if (name === 'specialization') {
      syncSpecializationQuestions(value);
    }
  };

  const handleExpChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setExperience(prev => ({ ...prev, [name]: value }));
  };

  const handleSkillRatingChange = (category: 'tech' | 'ai' | 'prof' | 'domain', name: string, rating: number) => {
    if (category === 'tech') setTechSkills(prev => ({ ...prev, [name]: rating }));
    if (category === 'ai') setAiSkills(prev => ({ ...prev, [name]: rating }));
    if (category === 'prof') setProfSkills(prev => ({ ...prev, [name]: rating }));
    if (category === 'domain') setDomainSkills(prev => ({ ...prev, [name]: rating }));
  };

  // Submit Assessment Flow
  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitPhase(1);

    // Simulate analysis steps visually
    setTimeout(() => setSubmitPhase(2), 1200);
    setTimeout(() => setSubmitPhase(3), 2400);

    try {
      const res = await fetch('/api/db/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalInfo,
          experience,
          techSkills,
          aiSkills,
          profSkills,
          domainSkills,
          status: 'completed'
        }),
      });

      const data = await res.json();

      setTimeout(() => {
        if (res.ok) {
          // Client-side local storage backup for serverless environments
          try {
            const completedAssessment = {
              id: data.id,
              studentId: session?.id || 'guest',
              status: 'completed',
              personalInfo,
              experience,
              techSkills,
              aiSkills,
              profSkills,
              domainSkills,
              result: data.result,
              createdAt: new Date().toISOString(),
              completedAt: new Date().toISOString()
            };
            localStorage.setItem(`assessment_${data.id}`, JSON.stringify(completedAssessment));
            
            // Also save to local assessment list
            const localListStr = localStorage.getItem('cc_local_assessments');
            const localList = localListStr ? JSON.parse(localListStr) : [];
            
            // Avoid duplicates
            if (!localList.some((item: any) => item.id === data.id)) {
              localList.unshift(completedAssessment);
              localStorage.setItem('cc_local_assessments', JSON.stringify(localList));
            }
          } catch (e) {
            console.error('Failed to save assessment to localStorage:', e);
          }

          router.push(`/assessment/result/${data.id}`);
        } else {
          alert(data.error || 'Failed to submit assessment.');
          setSubmitting(false);
        }
      }, 3500);

    } catch (err) {
      console.error(err);
      alert('An error occurred during submission.');
      setSubmitting(false);
    }
  };

  const specializations = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain'];
  const careers = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain', 'Consulting', 'Product Management', 'Entrepreneurship'];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background text-foreground">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="mt-4 text-sm text-muted-foreground">Preparing career compass modules...</p>
      </div>
    );
  }

  // Submission Loader Screen
  if (submitting) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#09090b] text-white p-6 text-center relative overflow-hidden">
        <div className="bg-mesh-glow top-0 left-0 bg-violet-600/20" />
        <div className="bg-mesh-glow bottom-0 right-0 bg-indigo-600/20" />

        <div className="max-w-md w-full space-y-8 z-10">
          <div className="relative flex justify-center">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-2xl shadow-primary/30 animate-bounce">
              <Brain className="h-10 w-10 text-white" />
            </div>
            <div className="absolute inset-0 rounded-2xl bg-primary/20 blur-xl animate-pulse" />
          </div>

          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-bold">AI Career Mentor Analyzing Profile</h2>
            <p className="text-sm text-muted-foreground">Computing your MBA placements preparedness score...</p>
          </div>

          {/* Progress Timeline */}
          <div className="space-y-4 text-left p-6 rounded-2xl glass-panel">
            <div className="flex items-center gap-3">
              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold ${submitPhase >= 1 ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground'}`}>
                {submitPhase > 1 ? <Check className="h-3.5 w-3.5" /> : '1'}
              </div>
              <span className={`text-sm ${submitPhase >= 1 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>Auditing academic achievements & details</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold ${submitPhase >= 2 ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground'}`}>
                {submitPhase > 2 ? <Check className="h-3.5 w-3.5" /> : '2'}
              </div>
              <span className={`text-sm ${submitPhase >= 2 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>Analyzing core technology, AI & soft skills</span>
            </div>
            <div className="flex items-center gap-3">
              <div className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-semibold ${submitPhase >= 3 ? 'bg-primary text-white' : 'bg-white/5 text-muted-foreground'}`}>
                '3'
              </div>
              <span className={`text-sm ${submitPhase >= 3 ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>Synthesizing gaps and generating 90-day roadmaps</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stepTitles = [
    'Academic & Career Goal',
    'Experience & Activities',
    'Technology Skills',
    'AI Skills',
    'Professional Skills',
    'Specialization competency'
  ];

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden transition-colors duration-300 bg-background text-foreground">
      <Header />

      <main className="flex-grow z-10 max-w-4xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Progress wizard */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">Step {step} of 6</span>
            <span className="text-sm font-semibold">{stepTitles[step - 1]}</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
            <div className="bg-gradient-to-r from-violet-500 to-indigo-600 h-full rounded-full transition-all duration-300" style={{ width: `${(step / 6) * 100}%` }} />
          </div>
        </div>

        {/* Wizard Form Frame */}
        <div className="rounded-2xl glass-card p-6 md:p-8 space-y-6">
          {/* STEP 1: Personal Info & Career Goal */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold">Academic profile & target path</h2>
                <p className="text-sm text-muted-foreground">Confirm your MBA specialization and preferred placement direction.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">MBA Specialization</label>
                  <select
                    name="specialization"
                    value={personalInfo.specialization}
                    onChange={handlePersonalChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
                  >
                    {specializations.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">CGPA</label>
                  <input
                    name="cgpa"
                    type="text"
                    value={personalInfo.cgpa}
                    onChange={handlePersonalChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                    placeholder="e.g. 9.1"
                  />
                </div>
              </div>

              {/* Preferred career select cards */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-muted-foreground uppercase">Preferred Career *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {careers.map((career) => (
                    <div
                      key={career}
                      onClick={() => setPersonalInfo(prev => ({ ...prev, preferredCareer: career }))}
                      className={`p-4 rounded-xl border cursor-pointer hover:bg-secondary/40 transition-all space-y-1 relative overflow-hidden ${personalInfo.preferredCareer === career ? 'border-primary bg-primary/5 shadow-md shadow-primary/5' : 'border-white/5 bg-background/40'}`}
                    >
                      <h4 className="font-semibold text-sm">{career}</h4>
                      <p className="text-[11px] text-muted-foreground leading-tight">Apply dynamic benchmarks.</p>
                      {personalInfo.preferredCareer === career && (
                        <div className="absolute top-2 right-2 h-4 w-4 bg-primary text-white rounded-full flex items-center justify-center">
                          <Check className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Work Experience Details */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold">Experience & Extracurricular details</h2>
                <p className="text-sm text-muted-foreground">Tell us about your corporate internships, work experience, and accomplishments.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Internships Count</label>
                  <input
                    name="internshipCount"
                    type="number"
                    value={experience.internshipCount}
                    onChange={handleExpChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Certifications Count</label>
                  <input
                    name="certificationsCount"
                    type="number"
                    value={experience.certificationsCount}
                    onChange={handleExpChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Internship Details</label>
                  <textarea
                    name="internshipDetails"
                    value={experience.internshipDetails}
                    onChange={handleExpChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all h-16"
                    placeholder="e.g. Sales Intern at FMCG, financial modeling for micro-finance"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Work Experience</label>
                  <textarea
                    name="workExperience"
                    value={experience.workExperience}
                    onChange={handleExpChange}
                    className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all h-16"
                    placeholder="e.g. 2 Years as Associate Consultant at EY, 18 Months Software Engineer at TCS"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Live Projects</label>
                    <input
                      name="liveProjects"
                      type="text"
                      value={experience.liveProjects}
                      onChange={handleExpChange}
                      className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      placeholder="e.g. dynamic demand forecast layout"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Certification Details</label>
                    <input
                      name="certificationNames"
                      type="text"
                      value={experience.certificationNames}
                      onChange={handleExpChange}
                      className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      placeholder="e.g. CFA Level 1, Google Analytics"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Leadership Roles</label>
                    <input
                      name="leadershipRoles"
                      type="text"
                      value={experience.leadershipRoles}
                      onChange={handleExpChange}
                      className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      placeholder="e.g. Placement Coordinator"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Workshops Attended</label>
                    <input
                      name="workshops"
                      type="text"
                      value={experience.workshops}
                      onChange={handleExpChange}
                      className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      placeholder="e.g. Advanced Tableau Bootcamps"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-muted-foreground uppercase mb-2">Case Competitions</label>
                    <input
                      name="competitions"
                      type="text"
                      value={experience.competitions}
                      onChange={handleExpChange}
                      className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                      placeholder="e.g. HUL L.I.M.E. Participant"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEPS 3, 4, 5: Skills rating layout (1-5 slider or radio buttons) */}
          {(step === 3 || step === 4 || step === 5) && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold">{stepTitles[step - 1]}</h2>
                <p className="text-sm text-muted-foreground">Rate your proficiency from 1 (Novice) to 5 (Expert).</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {Object.entries(
                  step === 3 ? techSkills : step === 4 ? aiSkills : profSkills
                ).map(([name, rating]) => (
                  <div key={name} className="p-4 rounded-xl border border-white/5 bg-background/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{name}</span>
                      <span className="text-xs bg-primary/10 border border-primary/20 text-primary font-bold px-2 py-0.5 rounded">
                        Rating: {rating}/5
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-1.5">
                      {[1, 2, 3, 4, 5].map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleSkillRatingChange(
                            step === 3 ? 'tech' : step === 4 ? 'ai' : 'prof',
                            name,
                            val
                          )}
                          className={`flex-1 py-1 text-xs font-semibold rounded transition-all border ${rating === val ? 'bg-primary text-white border-primary' : 'bg-background hover:bg-secondary border-white/5 text-muted-foreground'}`}
                        >
                          {val}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 6: Dynamic Specialization questions */}
          {step === 6 && (
            <div className="space-y-6">
              <div className="space-y-1">
                <h2 className="font-serif text-2xl font-bold">Domain competency evaluation</h2>
                <p className="text-sm text-muted-foreground">Answer these 7 competency questions specific to your MBA specialization ({personalInfo.specialization}).</p>
              </div>

              <div className="space-y-6 divide-y divide-white/5">
                {specializationQuestions.map((q, index) => {
                  const rating = domainSkills[q.id] || 3;
                  return (
                    <div key={q.id} className={`space-y-3 ${index > 0 ? 'pt-6' : ''}`}>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-sm font-semibold leading-relaxed">
                          Q{index + 1}. {q.text}
                        </span>
                        <span className="text-xs bg-primary/10 border border-primary/20 text-primary font-bold px-2.5 py-0.5 rounded shrink-0">
                          {rating}/5
                        </span>
                      </div>

                      <div className="flex items-center gap-2 max-w-sm">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleSkillRatingChange('domain', q.id, val)}
                            className={`flex-1 py-1.5 text-xs font-semibold rounded border transition-all ${rating === val ? 'bg-primary text-white border-primary shadow-sm shadow-primary/10' : 'bg-background hover:bg-secondary border-white/5 text-muted-foreground'}`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Wizard Action buttons */}
          <div className="flex items-center justify-between pt-6 border-t border-white/5">
            <button
              type="button"
              disabled={step === 1}
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>

            {step < 6 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-violet-500 to-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:from-violet-600 hover:to-indigo-700 transition-all shadow-lg shadow-violet-500/20"
              >
                Submit Assessment
                <Sparkles className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
