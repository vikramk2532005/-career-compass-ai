'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Compass, Mail, ArrowLeft, CheckCircle } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 relative overflow-hidden bg-background">
      {/* Glow Effects */}
      <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/15" />
      <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/15" />

      {/* Main card */}
      <div className="w-full max-w-md rounded-2xl glass-card p-8 z-10 space-y-6">
        {/* Logo and Headings */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20 mb-2">
            <Compass className="h-6 w-6" />
          </Link>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground">Reset Password</h2>
          <p className="text-sm text-muted-foreground">We will send you instructions to reset your password</p>
        </div>

        {submitted ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10 text-green-400">
              <CheckCircle className="h-6 w-6" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              If an account exists for <strong className="text-foreground">{email}</strong>, you will receive an email containing a link to reset your password shortly.
            </p>
            <Link
              href="/auth/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all"
            >
              Back to Sign In
            </Link>
          </div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-border bg-background/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="you@mba.edu"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 shadow-md shadow-primary/20 transition-all"
            >
              Send Reset Link
            </button>

            <Link
              href="/auth/login"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-all pt-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Sign In
            </Link>
          </form>
        )}
      </div>
    </div>
  );
}
