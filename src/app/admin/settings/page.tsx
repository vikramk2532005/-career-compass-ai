'use client';

import { useState, useEffect } from 'react';
import { Settings, Save, AlertCircle, Download, Upload, RefreshCw, CheckCircle, Database } from 'lucide-react';

interface Question {
  id: string;
  text: string;
}

export default function AdminSettings() {
  const [loading, setLoading] = useState(true);
  const [savingWeights, setSavingWeights] = useState(false);
  const [savingQuestions, setSavingQuestions] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [weightsError, setWeightsError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Settings State
  const [scoringWeights, setScoringWeights] = useState({
    academic: 15,
    experience: 25,
    skills: 35,
    domain: 25
  });

  const [questions, setQuestions] = useState<Record<string, Question[]>>({});
  const [activeSpec, setActiveSpec] = useState('HR');
  const [editedQuestions, setEditedQuestions] = useState<Question[]>([]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/db/settings');
      const data = await res.json();
      if (data.settings) {
        setScoringWeights(data.settings.scoringWeights);
        setQuestions(data.settings.questions || {});
        setEditedQuestions(data.settings.questions?.[activeSpec] || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Update question edit list when active specialization changes
  useEffect(() => {
    if (questions[activeSpec]) {
      setEditedQuestions(questions[activeSpec]);
    }
  }, [activeSpec, questions]);

  const handleWeightChange = (name: string, value: number) => {
    setScoringWeights(prev => {
      const updated = { ...prev, [name]: value };
      const sum = updated.academic + updated.experience + updated.skills + updated.domain;
      if (sum !== 100) {
        setWeightsError(`Weights must sum to 100%. Currently: ${sum}%`);
      } else {
        setWeightsError('');
      }
      return updated;
    });
  };

  const handleSaveWeights = async () => {
    const sum = scoringWeights.academic + scoringWeights.experience + scoringWeights.skills + scoringWeights.domain;
    if (sum !== 100) {
      alert('Weights must equal 100% before saving.');
      return;
    }

    setSavingWeights(true);
    setSuccessMsg('');
    try {
      const res = await fetch('/api/db/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: { scoringWeights }
        })
      });
      if (res.ok) {
        showSuccess('Scoring weights saved successfully.');
      } else {
        alert('Failed to save weights.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingWeights(false);
    }
  };

  const handleQuestionTextChange = (idx: number, text: string) => {
    setEditedQuestions(prev => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], text };
      return updated;
    });
  };

  const handleSaveQuestions = async () => {
    setSavingQuestions(true);
    setSuccessMsg('');
    try {
      const updatedQuestions = {
        ...questions,
        [activeSpec]: editedQuestions
      };

      const res = await fetch('/api/db/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: { questions: updatedQuestions }
        })
      });

      if (res.ok) {
        setQuestions(updatedQuestions);
        showSuccess(`Successfully saved ${activeSpec} domain questions.`);
      } else {
        alert('Failed to save questions.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingQuestions(false);
    }
  };

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  // Database Backup
  const downloadBackup = async () => {
    try {
      const res = await fetch('/api/db/backup');
      const data = await res.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `Career_Compass_DB_Backup_${Date.now()}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error(err);
      alert('Failed to export backup.');
    }
  };

  // Database Restore
  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || !e.target.files[0]) return;
    const file = e.target.files[0];
    
    if (!confirm('Warning: Restoring will overwrite the current database. All current students and assessments will be replaced. Proceed?')) {
      return;
    }

    setRestoring(true);
    try {
      const text = await file.text();
      const dbObj = JSON.parse(text);

      const res = await fetch('/api/db/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dbObj)
      });

      if (res.ok) {
        alert('Database successfully restored. Reloading configurations...');
        fetchSettings();
      } else {
        const data = await res.json();
        alert(data.error || 'Restore failed. Invalid format.');
      }
    } catch (err) {
      console.error(err);
      alert('Error reading backup file.');
    } finally {
      setRestoring(false);
      // Reset file input
      e.target.value = '';
    }
  };

  // Database Reset
  const handleReset = async () => {
    if (!confirm('CRITICAL WARNING: This will permanently delete ALL students, assessment records, and timeline activity logs. Scoring weights and questions will be preserved. Proceed?')) {
      return;
    }

    setResetting(true);
    try {
      const res = await fetch('/api/db/reset', { method: 'POST' });
      if (res.ok) {
        alert('Database successfully reset. Student and assessment records wiped.');
        fetchSettings();
      } else {
        alert('Failed to reset database.');
      }
    } catch (err) {
      console.error(err);
      alert('An unexpected error occurred.');
    } finally {
      setResetting(false);
    }
  };

  const specs = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 text-muted-foreground">
        <RefreshCw className="h-6 w-6 text-primary animate-spin" />
        <span className="ml-2 text-sm">Loading configurations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="space-y-1">
        <h1 className="font-serif text-3xl font-bold tracking-tight">System Settings</h1>
        <p className="text-sm text-muted-foreground">Configure assessment weighting ratios, customize dynamic questionnaires, and manage database dumps.</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl border border-green-500/20 bg-green-500/5 text-xs text-green-400 font-semibold flex items-center gap-2 animate-pulse">
          <CheckCircle className="h-4.5 w-4.5 text-green-500" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Settings Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT: Scoring and Backup */}
        <div className="lg:col-span-4 space-y-6">
          {/* Scoring Weights */}
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" /> Scoring Weights
            </h3>
            
            {weightsError && (
              <div className="p-3 text-[11px] bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg flex items-start gap-1.5 font-medium leading-tight">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{weightsError}</span>
              </div>
            )}

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Academic Weight (CGPA)</label>
                <input
                  type="number"
                  value={scoringWeights.academic}
                  onChange={(e) => handleWeightChange('academic', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Experience Weight</label>
                <input
                  type="number"
                  value={scoringWeights.experience}
                  onChange={(e) => handleWeightChange('experience', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Skills Weight (Tech/AI/Soft)</label>
                <input
                  type="number"
                  value={scoringWeights.skills}
                  onChange={(e) => handleWeightChange('skills', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Domain Competency Weight</label>
                <input
                  type="number"
                  value={scoringWeights.domain}
                  onChange={(e) => handleWeightChange('domain', parseInt(e.target.value) || 0)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1"
                />
              </div>
            </div>

            <button
              onClick={handleSaveWeights}
              disabled={savingWeights || !!weightsError}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all disabled:opacity-50"
            >
              <Save className="h-4 w-4" /> Save Weights
            </button>
          </div>

          {/* Database Backup Restores */}
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <h3 className="font-serif text-lg font-bold flex items-center gap-2">
              <Database className="h-5 w-5 text-primary" /> Database Operations
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Export the current state of students, assessments, settings, and logs. Restoring files replaces the database completely.
            </p>

            <div className="space-y-3">
              <button
                onClick={downloadBackup}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary py-2 text-sm font-semibold hover:bg-secondary/80 transition-all"
              >
                <Download className="h-4 w-4" /> Export DB Backup
              </button>

              <label className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-primary/20 bg-primary/5 hover:bg-primary/10 text-primary py-2 text-sm font-semibold cursor-pointer transition-all">
                <Upload className="h-4.5 w-4.5" />
                {restoring ? 'Restoring DB...' : 'Restore DB File'}
                <input
                  type="file"
                  accept=".json"
                  onChange={handleRestore}
                  disabled={restoring}
                  className="hidden"
                />
              </label>

              <button
                onClick={handleReset}
                disabled={resetting}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 py-2 text-sm font-semibold transition-all disabled:opacity-50"
              >
                {resetting ? 'Resetting...' : 'Clear Student & assessment data'}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Customize Specialization Questions */}
        <div className="lg:col-span-8">
          <div className="p-6 rounded-2xl glass-card space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="space-y-1">
                <h3 className="font-serif text-lg font-bold">Manage Specialization Questions</h3>
                <p className="text-xs text-muted-foreground">Modify the 7 competence evaluation items for each MBA major.</p>
              </div>

              {/* Specialization selector */}
              <div className="flex gap-1.5 bg-white/5 p-1 rounded-lg">
                {specs.slice(0, 3).map((spec) => (
                  <button
                    key={spec}
                    onClick={() => setActiveSpec(spec)}
                    className={`px-3 py-1 rounded text-xs font-semibold transition-all ${activeSpec === spec ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    {spec}
                  </button>
                ))}
                <select
                  value={specs.includes(activeSpec) && specs.indexOf(activeSpec) >= 3 ? activeSpec : ''}
                  onChange={(e) => e.target.value && setActiveSpec(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-muted-foreground outline-none px-2 cursor-pointer"
                >
                  <option value="" disabled>More...</option>
                  {specs.slice(3).map(spec => (
                    <option key={spec} value={spec} className="bg-card text-foreground">{spec}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Questions inputs list */}
            <div className="space-y-4">
              {editedQuestions.map((q, idx) => (
                <div key={q.id} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-muted-foreground">Question {idx + 1}</label>
                  <input
                    type="text"
                    value={q.text}
                    onChange={(e) => handleQuestionTextChange(idx, e.target.value)}
                    className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary transition-all"
                  />
                </div>
              ))}
            </div>

            <button
              onClick={handleSaveQuestions}
              disabled={savingQuestions}
              className="w-full md:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow"
            >
              <Save className="h-4.5 w-4.5" /> Save {activeSpec} Questions
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
