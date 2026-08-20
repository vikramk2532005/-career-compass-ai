'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Sparkles, 
  BookOpen, 
  Award, 
  CheckCircle2, 
  Download, 
  ChevronRight, 
  GraduationCap, 
  CheckSquare, 
  FileSpreadsheet, 
  FileText, 
  FileCheck,
  Compass, 
  Briefcase, 
  Clock, 
  Target, 
  ChevronDown, 
  Activity
} from 'lucide-react';

import Header from '@/components/Header';
import { generateRoadmap, SpecializationRoles, RoadmapResult } from '@/lib/roadmap-engine';
import { exportToExcel, exportToPDF, exportToWord } from '@/lib/roadmap-exporters';

export default function RoadmapGeneratorPage() {
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<RoadmapResult | null>(null);
  const [checkedWeeks, setCheckedWeeks] = useState<Record<number, boolean>>({});
  
  // Form State
  const [specialization, setSpecialization] = useState('HR');
  const [role, setRole] = useState('HR Recruiter');
  const [education, setEducation] = useState('MBA/Master\'s');
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [experience, setExperience] = useState('Fresher');

  // Handle specialization sync with roles list
  useEffect(() => {
    const roles = SpecializationRoles[specialization] || [];
    if (roles.length > 0 && !roles.includes(role)) {
      setRole(roles[0]);
    }
  }, [specialization, role]);

  // Load existing roadmap from localStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('career_compass_roadmap_profile');
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        setSpecialization(profile.specialization);
        setRole(profile.role);
        setEducation(profile.education);
        setSkillLevel(profile.skillLevel);
        setExperience(profile.experience);

        const generated = generateRoadmap(
          profile.specialization,
          profile.role,
          profile.skillLevel,
          profile.experience,
          profile.education
        );
        setRoadmap(generated);

        // Load checked weeks
        const savedChecks = localStorage.getItem(`roadmap_checks_${profile.specialization}_${profile.role}`);
        if (savedChecks) {
          setCheckedWeeks(JSON.parse(savedChecks));
        }
      } catch (err) {
        console.error('Error loading saved roadmap profile:', err);
      }
    }
  }, []);

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setCheckedWeeks({});

    setTimeout(() => {
      const generated = generateRoadmap(specialization, role, skillLevel, experience, education);
      setRoadmap(generated);
      
      // Save profile config
      localStorage.setItem('career_compass_roadmap_profile', JSON.stringify({
        specialization,
        role,
        education,
        skillLevel,
        experience
      }));

      // Load checked states if user previously checked them for this configuration
      const savedChecks = localStorage.getItem(`roadmap_checks_${specialization}_${role}`);
      if (savedChecks) {
        setCheckedWeeks(JSON.parse(savedChecks));
      } else {
        localStorage.setItem(`roadmap_checks_${specialization}_${role}`, JSON.stringify({}));
      }

      setLoading(false);
    }, 1500);
  };

  const toggleWeekCheck = (weekNum: number) => {
    const updated = {
      ...checkedWeeks,
      [weekNum]: !checkedWeeks[weekNum]
    };
    setCheckedWeeks(updated);
    if (roadmap) {
      localStorage.setItem(`roadmap_checks_${roadmap.specialization}_${roadmap.role}`, JSON.stringify(updated));
    }
  };

  // Progress Metric calculations
  const totalWeeks = 12;
  const completedWeeksCount = Object.values(checkedWeeks).filter(Boolean).length;
  const progressPercent = Math.round((completedWeeksCount / totalWeeks) * 100);

  const specializations = Object.keys(SpecializationRoles);
  const rolesList = SpecializationRoles[specialization] || [];

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden transition-colors duration-300 bg-background text-foreground">
      {/* Mesh background glow */}
      <div className="bg-mesh-glow top-0 right-0 bg-violet-600/10" />
      <div className="bg-mesh-glow bottom-0 left-0 bg-indigo-600/10" />

      <Header />

      <main className="flex-grow z-10 max-w-7xl w-full mx-auto px-4 py-8 space-y-8">
        {/* Title */}
        <div className="space-y-1 text-center md:text-left max-w-3xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary mb-2">
            <Sparkles className="h-3.5 w-3.5" /> Customized 90-Day Pathways
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight">Placement Roadmap Builder</h1>
          <p className="text-sm text-muted-foreground">
            Construct a customized week-by-week learning syllabus, recommended software tools, projects, and certifications specifically aligned with your target specialization and career role.
          </p>
        </div>

        {/* Input Configuration & Action Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel inputs */}
          <form onSubmit={handleGenerate} className="lg:col-span-4 p-6 rounded-2xl glass-card space-y-4">
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <Target className="h-5 w-5 text-primary" /> Roadmap Parameters
            </h3>

            {/* Target Specialization */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">MBA Specialization</label>
              <select
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 transition-all"
              >
                {specializations.map(spec => (
                  <option key={spec} value={spec}>{spec}</option>
                ))}
              </select>
            </div>

            {/* Target Job Role */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Preferred Job Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 transition-all"
              >
                {rolesList.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Target Education */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Education Level</label>
              <select
                value={education}
                onChange={(e) => setEducation(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 transition-all"
              >
                <option value="High School">High School / Diploma</option>
                <option value="Bachelor's Degree">Bachelor's Degree (Non-Business)</option>
                <option value="BBA / Commerce Graduate">BBA / Commerce Graduate</option>
                <option value="MBA / Master's">MBA / Master's Degree</option>
                <option value="Executive Education / PhD">Executive Education / PhD</option>
              </select>
            </div>

            {/* Current Experience */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Current Experience</label>
              <select
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 transition-all"
              >
                <option value="Fresher">Fresher (No experience)</option>
                <option value="1-2 Years">1-2 Years Professional</option>
                <option value="3-5 Years">3-5 Years Professional</option>
                <option value="5+ Years">5+ Years Professional</option>
              </select>
            </div>

            {/* Current Skill level */}
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Skill Level</label>
              <select
                value={skillLevel}
                onChange={(e) => setSkillLevel(e.target.value)}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 transition-all"
              >
                <option value="Beginner">Beginner (No prior exposure)</option>
                <option value="Intermediate">Intermediate (Core knowledge)</option>
                <option value="Advanced">Advanced (Practical projects done)</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Activity className="h-4 w-4 animate-spin" />
                  Analyzing curriculum...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Learning Roadmap
                </>
              )}
            </button>
          </form>

          {/* Right panel output display */}
          <div className="lg:col-span-8 space-y-6">
            {!roadmap ? (
              <div className="p-12 border border-white/5 rounded-2xl bg-card/20 text-center space-y-4">
                <Compass className="h-12 w-12 text-primary/40 mx-auto animate-pulse" />
                <div className="max-w-md mx-auto space-y-1">
                  <h3 className="font-serif text-lg font-bold">No Roadmap Generated</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Please fill out the details on the left dashboard parameters panel and click generate to build your customized 90-day learning curriculum.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Generated Header & Action buttons */}
                <div className="flex flex-wrap items-center justify-between gap-4 p-6 rounded-2xl glass-card">
                  <div className="space-y-1">
                    <span className="text-[10px] text-primary font-bold uppercase tracking-wider">Ready Path</span>
                    <h2 className="text-2xl font-serif font-bold text-foreground">
                      {roadmap.role} Syllabus
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Track your weekly progress or download your roadmap files below.
                    </p>
                  </div>
                  
                  {/* Export Buttons */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => exportToExcel(roadmap)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold transition-all"
                      title="Export Excel Worksheet"
                    >
                      <FileSpreadsheet className="h-4 w-4 text-green-400" /> Excel
                    </button>
                    <button
                      onClick={() => exportToWord(roadmap)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs font-semibold transition-all"
                      title="Export Word Document"
                    >
                      <FileCheck className="h-4 w-4 text-blue-400" /> Word
                    </button>
                    <button
                      onClick={() => exportToPDF(roadmap)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary hover:bg-primary/95 px-3.5 py-2 text-xs font-semibold text-primary-foreground shadow transition-all"
                      title="Export PDF Report"
                    >
                      <Download className="h-4 w-4" /> PDF Report
                    </button>
                  </div>
                </div>

                {/* Progress Tracking Indicator */}
                <div className="p-6 rounded-2xl glass-card space-y-3">
                  <div className="flex items-center justify-between text-sm font-semibold">
                    <span className="flex items-center gap-1.5 text-foreground">
                      <CheckSquare className="h-4 w-4 text-primary" /> Roadmap Progress Checkpoint
                    </span>
                    <span className="text-muted-foreground">{completedWeeksCount} of {totalWeeks} Weeks completed ({progressPercent}%)</span>
                  </div>
                  <div className="w-full bg-white/5 h-3 rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-indigo-600 h-full rounded-full transition-all duration-500" 
                      style={{ width: `${progressPercent}%` }} 
                    />
                  </div>
                </div>

                {/* Profile Overview Banner */}
                <div className="p-5 border-l-4 border-primary rounded-r-2xl bg-primary/5 text-xs text-muted-foreground leading-relaxed">
                  <strong>Overview:</strong> {roadmap.overview}
                </div>

                {/* Step-by-Step Phases accordion */}
                <div className="space-y-6">
                  {roadmap.phases.map((phase, pIdx) => (
                    <div key={pIdx} className="p-6 rounded-2xl glass-card space-y-4">
                      <div className="border-b border-white/5 pb-3">
                        <span className="text-[10px] text-primary font-bold uppercase tracking-wider block">Phase {pIdx + 1}</span>
                        <h3 className="font-serif text-lg font-bold text-foreground">{phase.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1"><strong>Goal:</strong> {phase.goal}</p>
                      </div>

                      {/* Weeks list inside phase */}
                      <div className="space-y-4 pt-1">
                        {phase.weeks.map((w) => {
                          const isChecked = !!checkedWeeks[w.week];
                          return (
                            <div 
                              key={w.week} 
                              onClick={() => toggleWeekCheck(w.week)}
                              className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 flex items-start gap-3.5 ${isChecked ? 'border-primary/30 bg-primary/5 opacity-80' : 'border-white/5 bg-background/20 hover:border-white/10'}`}
                            >
                              <div className="pt-0.5 shrink-0">
                                <div className={`h-5.5 w-5.5 rounded border flex items-center justify-center transition-all ${isChecked ? 'bg-primary border-primary text-primary-foreground' : 'border-white/20'}`}>
                                  {isChecked && <CheckCircle2 className="h-4 w-4 stroke-[3]" />}
                                </div>
                              </div>
                              
                              <div className="space-y-2 flex-grow">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4 className={`text-sm font-semibold transition-all ${isChecked ? 'text-primary line-through' : 'text-foreground'}`}>
                                    Week {w.week}: {w.title}
                                  </h4>
                                </div>

                                <ul className="space-y-1 text-xs text-muted-foreground list-disc pl-4 leading-relaxed">
                                  {w.tasks.map((task, tIdx) => (
                                    <li key={tIdx}>{task}</li>
                                  ))}
                                </ul>

                                {/* Badges for tools and resources */}
                                <div className="flex flex-wrap gap-3 pt-1 items-center">
                                  <div className="flex flex-wrap gap-1">
                                    {w.tools.map((tool, toolIdx) => (
                                      <span key={toolIdx} className="text-[9px] font-semibold bg-white/5 border border-white/10 px-2 py-0.5 rounded text-foreground">
                                        🛠️ {tool}
                                      </span>
                                    ))}
                                  </div>
                                  <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                                    📚 <span className="italic">{w.resources.join(', ')}</span>
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Phase Mini Project box */}
                      <div className="p-4 rounded-xl border border-dashed border-primary/20 bg-primary/5 mt-4 space-y-2">
                        <div className="flex items-center gap-2">
                          <div className="h-7 w-7 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-xs">🎯</div>
                          <span className="text-xs font-bold text-primary">Phase Mini-Project: {phase.project.title}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-relaxed pl-9">
                          {phase.project.description}
                        </p>
                        <p className="text-[11px] text-muted-foreground pl-9">
                          <strong>Expected Outcome:</strong> <span className="italic text-foreground">{phase.outcome}</span>
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recommended Certifications section */}
                <div className="p-6 rounded-2xl glass-card space-y-4">
                  <h3 className="font-serif text-lg font-bold flex items-center gap-2">
                    <Award className="h-5 w-5 text-primary" /> Recommended Professional Credentials
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Adding these credentials to your CV enhances candidate screening conversion rates by aligning with top recruitment algorithms.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {roadmap.certifications.map((c, idx) => (
                      <div key={idx} className="p-4 rounded-xl border border-white/5 bg-background/20 flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                          <CheckCircle2 className="h-4.5 w-4.5" />
                        </div>
                        <span className="text-xs font-semibold text-foreground leading-tight">{c}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
