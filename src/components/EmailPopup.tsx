'use client';

import { useState } from 'react';
import { X, Mail, Send, CheckCircle, Sparkles } from 'lucide-react';

interface EmailPopupProps {
  isOpen: boolean;
  onClose: () => void;
  plan: 'free' | 'premium';
  studentName?: string;
  career?: string;
}

export default function EmailPopup({ isOpen, onClose, plan, studentName, career }: EmailPopupProps) {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const validateEmail = (email: string) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    // Simulate sending (replace with real email API call when backend is ready)
    await new Promise(resolve => setTimeout(resolve, 1200));

    // NOTE: Email sending is currently frontend-structured only.
    // To activate real email delivery, connect to an email API (e.g., SendGrid, Resend, Nodemailer)
    // by calling POST /api/email/send with { to: email, plan, studentName, career }
    console.log('[EmailPopup] Email would be sent to:', email, '| Plan:', plan);

    setSubmitted(true);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-2xl glass-card border border-white/10 shadow-2xl shadow-black/40 p-8 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="text-center space-y-4 py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-500/10 text-green-400">
              <CheckCircle className="h-7 w-7" />
            </div>
            <h3 className="font-serif text-xl font-bold">Check Your Inbox!</h3>
            <p className="text-sm text-muted-foreground">
              Your {plan === 'premium' ? 'personalized career plan' : 'evaluation report'} has been prepared and will be delivered to{' '}
              <span className="text-primary font-semibold">{email}</span> shortly.
            </p>
            <p className="text-xs text-muted-foreground/60 italic">
              Note: Email delivery requires a connected email service. Your report is available in-app.
            </p>
            <button
              onClick={onClose}
              className="mt-2 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all"
            >
              Back to Report
            </button>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary shrink-0">
                {plan === 'premium' ? <Sparkles className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="font-serif text-lg font-bold leading-tight">
                  {plan === 'premium'
                    ? '🎯 Your Personalized Career Plan is Ready!'
                    : '📊 Your Career Evaluation is Ready!'}
                </h3>
                {studentName && (
                  <p className="text-xs text-muted-foreground">Hi {studentName}!</p>
                )}
              </div>
            </div>

            {/* Plan badge */}
            <div className={`mb-5 p-3 rounded-xl text-xs leading-relaxed ${plan === 'premium'
                ? 'bg-violet-500/10 border border-violet-500/20 text-violet-300'
                : 'bg-blue-500/10 border border-blue-500/20 text-blue-300'
              }`}>
              {plan === 'premium' ? (
                <>
                  <strong className="block mb-1">✨ Premium Plan</strong>
                  Your detailed Career Compass report{career ? ` for ${career}` : ''} including your personalized
                  30-day activity plan with daily tasks, weekly goals, and skill development roadmap will be sent to your inbox.
                </>
              ) : (
                <>
                  <strong className="block mb-1">📋 Free Plan</strong>
                  Your Career Compass evaluation summary including readiness score, career match percentage,
                  strengths and skill gaps will be delivered to your email.
                </>
              )}
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="popup-email" className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Your Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <input
                    id="popup-email"
                    type="email"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(''); }}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/10 bg-background/50 py-2.5 pl-9 pr-4 text-sm placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
                    required
                  />
                </div>
                {error && <p className="text-xs text-red-400">{error}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/10 disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send My Report
                  </>
                )}
              </button>
            </form>

            <p className="mt-3 text-[10px] text-muted-foreground/50 text-center">
              We respect your privacy. Your email will only be used to send your report.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
