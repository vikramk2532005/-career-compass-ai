'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Compass, ShieldAlert, Lock, Mail } from 'lucide-react';

export default function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!email || !password) {
      setError('Please fill in all fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        // Enforce exact user denied requirement
        if (res.status === 403 || data.error?.includes('authorized')) {
          setError('Access Denied. You are not authorized to access the Admin Dashboard.');
        } else {
          setError(data.error || 'Authentication failed. Please verify credentials.');
        }
      } else {
        if (data.user.role !== 'admin') {
          setError('Access Denied. You are not authorized to access the Admin Dashboard.');
          // Clean up student session if they tried to login as admin
          await fetch('/api/auth/logout', { method: 'POST' });
        } else {
          router.push('/admin/dashboard');
          router.refresh();
        }
      }
    } catch (err) {
      console.error(err);
      setError('An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 relative overflow-hidden bg-[#09090b]">
      {/* Mesh background */}
      <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/15" />
      <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/15" />

      {/* Main card */}
      <div className="w-full max-w-md rounded-2xl glass-card p-8 z-10 space-y-6 border border-violet-500/10">
        {/* Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow shadow-primary/25 mb-2">
            <Compass className="h-6 w-6" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-tight text-white">Admin Console</h2>
          <p className="text-sm text-muted-foreground">Sign in with system administrator credentials</p>
        </div>

        {error && (
          <div className="flex items-start gap-2.5 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 leading-relaxed font-medium">
            <ShieldAlert className="h-4.5 w-4.5 shrink-0 text-red-500" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="admin@careercompass.ai"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Secret Key / Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
              <input
                type="password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-white outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow-md shadow-primary/25 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Authenticating...' : 'Enter System Panel'}
          </button>
        </form>

        <div className="text-center pt-2">
          <Link href="/" className="text-xs text-muted-foreground hover:text-white transition-colors">
            &larr; Return to student portal
          </Link>
        </div>
      </div>
    </div>
  );
}
