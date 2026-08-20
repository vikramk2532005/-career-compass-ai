'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Compass, Mail, Lock, User, Calendar, BookOpen, Star, Sparkles, AlertCircle } from 'lucide-react';

export default function Register() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    mbaYear: '2026',
    specialization: 'Finance',
    preferredCareer: 'Finance',
    cgpa: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!formData.fullName || !formData.email || !formData.password || !formData.mbaYear || !formData.specialization || !formData.preferredCareer) {
      setError('Please fill in all required fields.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const specializations = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain'];
  const careers = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain', 'Consulting', 'Product Management', 'Entrepreneurship'];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-12 relative overflow-hidden bg-background">
      {/* Glow Effects */}
      <div className="bg-mesh-glow top-0 left-1/4 bg-violet-600/15" />
      <div className="bg-mesh-glow bottom-0 right-1/4 bg-indigo-600/15" />

      {/* Main card */}
      <div className="w-full max-w-lg rounded-2xl glass-card p-8 z-10 space-y-6">
        {/* Logo and Headings */}
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-500/20 mb-2">
            <Compass className="h-6 w-6" />
          </Link>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-foreground">Create Your Account</h2>
          <p className="text-sm text-muted-foreground">Start your AI career readiness assessment</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form className="space-y-4" onSubmit={handleSubmit}>
          {/* Row 1: Full Name & Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Full Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  name="fullName"
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="Rahul Sharma"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="rahul@mba.edu"
                />
              </div>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
              <input
                name="password"
                type="password"
                required
                value={formData.password}
                onChange={handleChange}
                className="w-full rounded-lg border border-border bg-background/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>

          {/* Row 2: MBA Year & CGPA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">MBA Grad Year *</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <select
                  name="mbaYear"
                  value={formData.mbaYear}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
                >
                  <option value="2025">2025</option>
                  <option value="2026">2026</option>
                  <option value="2027">2027</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">CGPA (Optional)</label>
              <div className="relative">
                <Star className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <input
                  name="cgpa"
                  type="text"
                  value={formData.cgpa}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background/50 pl-10 pr-4 py-2 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
                  placeholder="e.g. 9.1 or 3.8"
                />
              </div>
            </div>
          </div>

          {/* Row 3: MBA Specialization & Preferred Career */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">MBA Specialization *</label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <select
                  name="specialization"
                  value={formData.specialization}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
                >
                  {specializations.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Preferred Career *</label>
              <div className="relative">
                <Sparkles className="absolute left-3 top-3 h-4.5 w-4.5 text-muted-foreground" />
                <select
                  name="preferredCareer"
                  value={formData.preferredCareer}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm text-foreground outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
                >
                  {careers.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 shadow-md shadow-primary/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Registering...' : 'Register & Start Assessment'}
          </button>
        </form>

        <div className="text-center text-xs text-muted-foreground pt-2">
          Already registered?{' '}
          <Link href="/auth/login" className="font-semibold text-primary hover:underline">
            Log In
          </Link>
        </div>
      </div>
    </div>
  );
}
