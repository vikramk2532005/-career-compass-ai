'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ChevronLeft, ChevronRight, CheckCircle, XCircle, Award,
  BarChart3, Brain, BookOpen, TrendingUp, ArrowRight, RefreshCw, Home
} from 'lucide-react';
import Header from '@/components/Header';
import { aptitudeQuestions, calculateAptitudeResult, type AptitudeResult } from '@/lib/aptitude-engine';

const categoryColors: Record<string, string> = {
  'Quantitative Aptitude': 'from-violet-600 to-violet-800',
  'Logical Reasoning': 'from-blue-600 to-blue-800',
  'Verbal Ability': 'from-emerald-600 to-emerald-800',
  'Data Interpretation': 'from-amber-600 to-amber-800',
  'Analytical Reasoning': 'from-rose-600 to-rose-800',
};

const categoryIcons: Record<string, React.ReactNode> = {
  'Quantitative Aptitude': <BarChart3 className="h-4 w-4" />,
  'Logical Reasoning': <Brain className="h-4 w-4" />,
  'Verbal Ability': <BookOpen className="h-4 w-4" />,
  'Data Interpretation': <TrendingUp className="h-4 w-4" />,
  'Analytical Reasoning': <Award className="h-4 w-4" />,
};

const levelColors: Record<string, string> = {
  'Excellent': 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  'Good': 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  'Moderate': 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  'Needs Improvement': 'text-red-400 bg-red-400/10 border-red-400/20',
};

export default function AptitudePage() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState<AptitudeResult | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [startTime] = useState(Date.now());
  const [timeTaken, setTimeTaken] = useState(0);

  const totalQ = aptitudeQuestions.length;
  const currentQ = aptitudeQuestions[currentIndex];
  const progress = ((currentIndex + 1) / totalQ) * 100;
  const answeredCount = Object.keys(answers).length;

  const handleAnswer = (optionIndex: number) => {
    if (submitted) return;
    setAnswers(prev => ({ ...prev, [currentQ.id]: optionIndex }));
    setShowExplanation(false);
  };

  const handleNext = () => {
    if (currentIndex < totalQ - 1) {
      setCurrentIndex(i => i + 1);
      setShowExplanation(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
      setShowExplanation(false);
    }
  };

  const handleSubmit = () => {
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    setTimeTaken(elapsed);
    const r = calculateAptitudeResult(answers);
    setResult(r);
    setSubmitted(true);

    // Save result to localStorage for use in combined evaluation
    localStorage.setItem('aptitude_result', JSON.stringify(r));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetake = () => {
    setAnswers({});
    setCurrentIndex(0);
    setSubmitted(false);
    setResult(null);
    setShowExplanation(false);
    localStorage.removeItem('aptitude_result');
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  if (submitted && result) {
    return (
      <div className="flex flex-col min-h-screen bg-background text-foreground">
        <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/10" />
        <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/10" />
        <Header />
        <main className="flex-grow z-10 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
          {/* Result Header */}
          <div className="p-8 rounded-2xl glass-card text-center space-y-4 border border-primary/10 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-indigo-600/5" />
            <div className="relative">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
                <Award className="h-8 w-8" />
              </div>
              <h1 className="font-serif text-3xl font-bold">Aptitude Assessment Complete!</h1>
              <p className="text-muted-foreground text-sm mt-1">Time taken: {formatTime(timeTaken)}</p>
              <div className={`inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full text-sm font-bold border ${levelColors[result.level]}`}>
                {result.level}
              </div>
            </div>
          </div>

          {/* Score Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Total', value: result.totalQuestions, color: 'text-foreground' },
              { label: 'Correct', value: result.correct, color: 'text-emerald-400' },
              { label: 'Incorrect', value: result.incorrect, color: 'text-red-400' },
              { label: 'Score', value: `${result.percentage}%`, color: 'text-primary' },
            ].map(({ label, value, color }) => (
              <div key={label} className="p-5 rounded-xl glass-card text-center border border-white/5">
                <div className={`text-3xl font-bold ${color}`}>{value}</div>
                <div className="text-xs text-muted-foreground mt-1 uppercase tracking-wider font-semibold">{label}</div>
              </div>
            ))}
          </div>

          {/* Score Bar */}
          <div className="p-6 rounded-2xl glass-card space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="font-semibold text-sm">Overall Aptitude Score</h2>
              <span className="text-2xl font-bold text-primary">{result.percentage}%</span>
            </div>
            <div className="h-4 bg-white/5 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-1000"
                style={{ width: `${result.percentage}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>0% - Needs Improvement</span>
              <span>40% - Moderate</span>
              <span>60% - Good</span>
              <span>80%+ - Excellent</span>
            </div>
          </div>

          {/* Category Breakdown */}
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <h2 className="font-serif text-lg font-bold">Category Breakdown</h2>
            <div className="space-y-3">
              {Object.entries(result.categoryScores).map(([cat, score]) => {
                const pct = Math.round((score.correct / score.total) * 100);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-primary">{categoryIcons[cat]}</span>
                        <span className="font-medium">{cat}</span>
                      </div>
                      <span className="font-bold">{score.correct}/{score.total} ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${categoryColors[cat]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Question Review */}
          <div className="p-6 rounded-2xl glass-card space-y-4">
            <h2 className="font-serif text-lg font-bold">Question Review</h2>
            <div className="space-y-4">
              {aptitudeQuestions.map((q, idx) => {
                const userAns = answers[q.id];
                const isCorrect = userAns === q.correctIndex;
                const isAnswered = userAns !== undefined;
                return (
                  <div key={q.id} className={`p-4 rounded-xl border ${isAnswered && isCorrect
                      ? 'border-emerald-500/20 bg-emerald-500/5'
                      : isAnswered
                        ? 'border-red-500/20 bg-red-500/5'
                        : 'border-white/5 bg-background/20'
                    }`}>
                    <div className="flex items-start gap-3">
                      <div className="shrink-0 mt-0.5">
                        {isAnswered && isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-emerald-400" />
                        ) : isAnswered ? (
                          <XCircle className="h-5 w-5 text-red-400" />
                        ) : (
                          <div className="h-5 w-5 rounded-full border border-muted-foreground/30 flex items-center justify-center">
                            <span className="text-[10px] text-muted-foreground">–</span>
                          </div>
                        )}
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <p className="text-sm font-medium">Q{idx + 1}. {q.question}</p>
                        <p className="text-xs text-muted-foreground">
                          Category: <span className="text-primary">{q.category}</span>
                        </p>
                        {isAnswered && !isCorrect && (
                          <p className="text-xs text-red-400">Your answer: {q.options[userAns]}</p>
                        )}
                        <p className="text-xs text-emerald-400">Correct: {q.options[q.correctIndex]}</p>
                        <p className="text-xs text-muted-foreground italic">{q.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 pb-8">
            <button
              onClick={handleRetake}
              className="inline-flex items-center gap-2 rounded-lg bg-secondary border border-border px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary/80 transition-all"
            >
              <RefreshCw className="h-4 w-4" /> Retake Assessment
            </button>
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md"
            >
              <Home className="h-4 w-4" /> Go to Dashboard
            </Link>
            <Link
              href="/assessment"
              className="inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-5 py-2.5 text-sm font-semibold text-primary hover:bg-primary/10 transition-all"
            >
              Career Assessment <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/10" />
      <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/10" />
      <Header />

      <main className="flex-grow z-10 max-w-3xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Page Title */}
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold">Aptitude Assessment</h1>
          <p className="text-sm text-muted-foreground">
            25 questions across Quantitative Aptitude, Logical Reasoning, Verbal Ability, Data Interpretation & Analytical Reasoning
          </p>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Question {currentIndex + 1} of {totalQ}</span>
            <span className="text-primary font-semibold">{currentQ.category}</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{answeredCount}/{totalQ} answered</span>
            <span>{totalQ - answeredCount} remaining</span>
          </div>
        </div>

        {/* Question Card */}
        <div className="p-6 rounded-2xl glass-card space-y-6 border border-white/5">
          {/* Category Badge */}
          <div className="flex items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-gradient-to-r ${categoryColors[currentQ.category]} text-white`}>
              {categoryIcons[currentQ.category]}
              {currentQ.category}
            </span>
            <span className="text-xs text-muted-foreground ml-auto">Q{currentIndex + 1}/{totalQ}</span>
          </div>

          {/* Question */}
          <div className="space-y-1">
            <h2 className="font-semibold text-lg leading-relaxed">{currentQ.question}</h2>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQ.options.map((option, idx) => {
              const isSelected = answers[currentQ.id] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-all duration-200 ${isSelected
                      ? 'border-primary bg-primary/10 text-foreground'
                      : 'border-white/5 bg-background/30 text-foreground/80 hover:border-white/20 hover:bg-white/5'
                    }`}
                >
                  <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold mr-3 shrink-0 ${isSelected ? 'bg-primary text-primary-foreground' : 'bg-white/5 text-muted-foreground'
                    }`}>
                    {['A', 'B', 'C', 'D'][idx]}
                  </span>
                  {option}
                </button>
              );
            })}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-secondary px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary/80 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>

            {currentIndex < totalQ - 1 ? (
              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md"
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-600/90 px-5 py-2 text-sm font-semibold text-white transition-all shadow-md"
              >
                <CheckCircle className="h-4 w-4" /> Submit Assessment
              </button>
            )}
          </div>
        </div>

        {/* Question Navigator */}
        <div className="p-5 rounded-2xl glass-card space-y-3">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Question Navigator</h3>
          <div className="flex flex-wrap gap-2">
            {aptitudeQuestions.map((q, idx) => {
              const isAnswered = answers[q.id] !== undefined;
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  onClick={() => { setCurrentIndex(idx); setShowExplanation(false); }}
                  className={`h-8 w-8 rounded-lg text-xs font-bold transition-all ${isCurrent
                      ? 'bg-primary text-primary-foreground ring-2 ring-primary/50'
                      : isAnswered
                        ? 'bg-primary/20 text-primary border border-primary/30'
                        : 'bg-white/5 text-muted-foreground border border-white/10 hover:bg-white/10'
                    }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-primary/20 border border-primary/30" /> Answered</div>
            <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-primary ring-1 ring-primary/50" /> Current</div>
            <div className="flex items-center gap-1.5"><div className="h-3 w-3 rounded bg-white/5 border border-white/10" /> Unanswered</div>
          </div>
        </div>

        {/* Submit Section */}
        {answeredCount === totalQ && (
          <div className="p-5 rounded-2xl glass-card border border-emerald-500/20 bg-emerald-500/5 flex items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-sm text-emerald-400">All {totalQ} questions answered!</p>
              <p className="text-xs text-muted-foreground">Click Submit to see your results and aptitude level.</p>
            </div>
            <button
              onClick={handleSubmit}
              className="shrink-0 inline-flex items-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-600/90 px-5 py-2.5 text-sm font-semibold text-white transition-all shadow-md"
            >
              <CheckCircle className="h-4 w-4" /> Submit
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
