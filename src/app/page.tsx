'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Brain, Briefcase, Award, GraduationCap, ChevronDown, CheckCircle, Mail, MapPin, Phone, Compass } from 'lucide-react';
import Header from '@/components/Header';

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  useEffect(() => {
    async function checkSession() {
      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();
        setSession(data.session);
      } catch (err) {
        console.error(err);
      }
    }
    checkSession();
  }, []);

  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  const faqs = [
    {
      q: 'How long does the MBA career readiness assessment take?',
      a: 'The assessment takes approximately 10 to 15 minutes. It covers your academic achievements, internships, technology skills, AI expertise, and professional capabilities, followed by dynamic questions tailored to your specialization.'
    },
    {
      q: 'What is the "AI Career Mentor" report?',
      a: 'It is a comprehensive analysis of your profile. It calculates your Career Readiness Score, matches you against 9 core MBA paths, identifies specific skill gaps, and generates a personalized 30/60/90-day learning roadmap.'
    },
    {
      q: 'Which MBA specializations are supported?',
      a: 'We support specialized tracks for Finance, Marketing, Human Resources (HR), Operations, Business Analytics, and Supply Chain Management.'
    },
    {
      q: 'Can I download my report as a PDF?',
      a: 'Yes, once you complete the assessment, a download button is generated allowing you to save a high-quality multi-page executive summary report for reference.'
    },
    {
      q: 'How accurate are the career matching recommendations?',
      a: 'The recommendations are based on an advanced matrix model that matches your technological capabilities, domain scores, and experience levels with real industry benchmarks. It provides a structured roadmap rather than just static choices.'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden transition-colors duration-300">
      {/* Background Mesh Glows */}
      <div className="bg-mesh-glow top-20 -left-40 bg-violet-500/20" />
      <div className="bg-mesh-glow bottom-40 -right-40 bg-indigo-500/20" />

      <Header />

      <main className="flex-grow z-10">
        {/* Hero Section */}
        <section className="relative px-6 py-20 md:py-32 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary tracking-wide uppercase">
                  <Brain className="h-4 w-4" /> AI-Powered Career Intelligence
                </div>
                <h1 className="font-serif text-4xl sm:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
                  Discover Your Career <br />
                  Potential with <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-indigo-400">AI</span>
                </h1>
                <p className="text-lg text-muted-foreground max-w-xl">
                  Evaluate your MBA readiness, map out critical skill gaps, and receive customized career recommendations and a structured 30/60/90-day placement roadmap.
                </p>
                <div className="flex flex-wrap gap-4 pt-2">
                  <Link
                    href={session ? '/assessment' : '/auth/register'}
                    className="group inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary/95 transition-all duration-200"
                  >
                    Start Assessment
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                  <Link
                    href="#features"
                    className="inline-flex items-center justify-center rounded-lg border border-border bg-card/40 px-6 py-3 text-base font-semibold text-foreground hover:bg-secondary transition-all"
                  >
                    Learn More
                  </Link>
                </div>
              </div>

              {/* Dynamic Neural Compass Illustration */}
              <div className="lg:col-span-5 relative flex justify-center">
                <div className="relative w-80 h-80 sm:w-96 sm:h-96 rounded-3xl glass-card flex items-center justify-center p-8 overflow-hidden group">
                  {/* Floating particles */}
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(139,92,246,0.15),transparent_60%)]" />
                  <div className="absolute top-1/4 left-1/4 w-3 h-3 rounded-full bg-violet-400 blur-xs animate-pulse" />
                  <div className="absolute bottom-1/3 right-1/4 w-2 h-2 rounded-full bg-indigo-400 blur-xs animate-pulse-slow" />

                  {/* Compass circle */}
                  <div className="w-64 h-64 rounded-full border border-white/10 flex items-center justify-center relative animate-[spin_20s_linear_infinite]">
                    <div className="w-48 h-48 rounded-full border border-white/5 border-dashed flex items-center justify-center" />
                    <div className="absolute top-0 text-[10px] text-muted-foreground font-mono">FIN</div>
                    <div className="absolute bottom-0 text-[10px] text-muted-foreground font-mono">MKT</div>
                    <div className="absolute left-0 text-[10px] text-muted-foreground font-mono">OPS</div>
                    <div className="absolute right-0 text-[10px] text-muted-foreground font-mono">ANA</div>
                  </div>

                  {/* Central Glow Needle */}
                  <div className="absolute w-2 h-36 bg-gradient-to-t from-violet-500 via-fuchsia-500 to-indigo-500 rounded-full shadow-lg shadow-violet-500/50 transform rotate-45" />
                  <div className="absolute w-6 h-6 rounded-full bg-white border-4 border-indigo-600 shadow-md" />

                  <div className="absolute bottom-4 left-4 right-4 glass-panel py-2 px-3 rounded-lg border border-white/5 text-center text-xs font-medium text-muted-foreground">
                    ⚡ Neural analysis in real time
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 px-6 bg-secondary/30 border-y border-border transition-colors duration-300">
          <div className="mx-auto max-w-7xl text-center space-y-12">
            <div className="space-y-4 max-w-3xl mx-auto">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">Comprehensive Placement Evaluation</h2>
              <p className="text-muted-foreground">
                We analyze your MBA profile using multidimensional scoring vectors corresponding to actual corporate recruiting requirements.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="p-8 rounded-2xl glass-card text-left space-y-4 hover:translate-y-[-4px] transition-transform duration-300">
                <div className="h-12 w-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                  <Brain className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Multidimensional Skills Audit</h3>
                <p className="text-muted-foreground text-sm">
                  Ratings across core technology tools, professional soft skills, and crucial AI capabilities like prompt engineering and report automation.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-8 rounded-2xl glass-card text-left space-y-4 hover:translate-y-[-4px] transition-transform duration-300">
                <div className="h-12 w-12 rounded-xl bg-fuchsia-500/10 flex items-center justify-center text-fuchsia-400">
                  <Briefcase className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Domain competency metrics</h3>
                <p className="text-muted-foreground text-sm">
                  Receive 7 specialized competency questions mapped to your major to evaluate core MBA knowledge and preparedness.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-8 rounded-2xl glass-card text-left space-y-4 hover:translate-y-[-4px] transition-transform duration-300">
                <div className="h-12 w-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold">Personalized 30/60/90 Day Plan</h3>
                <p className="text-muted-foreground text-sm">
                  Receive concrete, actionable steps including recommended certifications, software projects, and network targets to lock in placements.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Process Section */}
        <section id="process" className="py-20 px-6">
          <div className="mx-auto max-w-7xl text-center space-y-16">
            <div className="space-y-4 max-w-3xl mx-auto">
              <h2 className="font-serif text-3xl sm:text-4xl font-bold">The Assessment Process</h2>
              <p className="text-muted-foreground">
                Follow four simple steps to generate your MBA career compass report.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-8 relative">
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-bold text-lg mx-auto">1</div>
                <h3 className="font-bold text-lg">Input Profile</h3>
                <p className="text-muted-foreground text-sm px-4">Provide academic metrics, specialization detail, and preferred career goal.</p>
              </div>
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-bold text-lg mx-auto">2</div>
                <h3 className="font-bold text-lg">Rate Competencies</h3>
                <p className="text-muted-foreground text-sm px-4">Score yourself on technology, AI utilities, and professional behaviors.</p>
              </div>
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-bold text-lg mx-auto">3</div>
                <h3 className="font-bold text-lg">Domain Evaluation</h3>
                <p className="text-muted-foreground text-sm px-4">Solve 7 tailored competency questions relating to your MBA major.</p>
              </div>
              <div className="space-y-4">
                <div className="h-12 w-12 rounded-full bg-primary/20 border border-primary text-primary flex items-center justify-center font-bold text-lg mx-auto">4</div>
                <h3 className="font-bold text-lg">AI Compass Analysis</h3>
                <p className="text-muted-foreground text-sm px-4">Review scores, download your PDF report, and kick off your roadmap.</p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-20 px-6 bg-secondary/30 border-y border-border transition-colors duration-300">
          <div className="mx-auto max-w-3xl space-y-12">
            <h2 className="font-serif text-3xl font-bold text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqs.map((faq, idx) => (
                <div key={idx} className="rounded-xl border border-border bg-card/50 overflow-hidden transition-all duration-200">
                  <button
                    onClick={() => toggleFaq(idx)}
                    className="flex w-full items-center justify-between p-5 text-left font-semibold text-foreground hover:bg-secondary/40 transition-colors"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`h-5 w-5 text-muted-foreground transition-transform duration-300 ${activeFaq === idx ? 'transform rotate-180' : ''}`} />
                  </button>
                  {activeFaq === idx && (
                    <div className="p-5 pt-0 text-sm text-muted-foreground border-t border-white/5 bg-background/20 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <section id="contact" className="py-20 px-6">
          <div className="mx-auto max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
              <div className="space-y-6">
                <h2 className="font-serif text-3xl sm:text-4xl font-bold">Get in Touch</h2>
                <p className="text-muted-foreground">
                  Have questions about integrating Career Compass AI with your MBA college placement cell or managing custom questionnaires? Reach out to us.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Mail className="h-5 w-5 text-primary" />
                    <a href="mailto:vikramk2052005@gmail.com" className="hover:text-primary transition-colors">vikramk2052005@gmail.com</a>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <Phone className="h-5 w-5 text-primary" />
                    <a href="tel:+917305726404" className="hover:text-primary transition-colors">+91 73057 26404</a>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <MapPin className="h-5 w-5 text-primary" />
                    <span>Innovation Hub, Bangalore, India</span>
                  </div>
                </div>

                {/* About Me Card */}
                <div className="p-5 rounded-xl bg-gradient-to-br from-violet-600/10 to-indigo-600/5 border border-violet-500/15 flex items-start gap-4">
                  <img
                    src="/vkrt-logo.png"
                    alt="VKRT Logo"
                    className="h-14 w-auto rounded-lg object-contain shrink-0"
                  />
                  <div className="space-y-1">
                    <h4 className="font-serif font-bold text-base">Vikram</h4>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      Founder & Developer of Career Compass AI. Passionate about helping MBA students bridge the gap between education and industry-ready skills through intelligent career guidance technology.
                    </p>
                    <a
                      href="mailto:vikramk2052005@gmail.com?subject=Career Compass AI - Message&body=Hello Vikram,"
                      className="inline-flex items-center gap-1.5 mt-2 text-xs font-semibold text-primary hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" /> Send Me a Message
                    </a>
                  </div>
                </div>
              </div>

              <div className="p-8 rounded-2xl glass-card space-y-4">
                <h3 className="font-serif text-xl font-bold">Send us a message</h3>
                <form
                  className="space-y-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const name = (form.querySelector('#contact-name') as HTMLInputElement)?.value || '';
                    const email = (form.querySelector('#contact-email') as HTMLInputElement)?.value || '';
                    const message = (form.querySelector('#contact-message') as HTMLTextAreaElement)?.value || '';
                    window.location.href = `mailto:vikramk2052005@gmail.com?subject=Career Compass AI Enquiry from ${encodeURIComponent(name)}&body=${encodeURIComponent(message)}%0A%0AFrom: ${encodeURIComponent(name)}%0AEmail: ${encodeURIComponent(email)}`;
                  }}
                >
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Name</label>
                    <input id="contact-name" type="text" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="Your Name" />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email</label>
                    <input id="contact-email" type="email" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all" placeholder="you@example.com" />
                  </div>
                  <div>
                    <label htmlFor="contact-message" className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Message</label>
                    <textarea id="contact-message" className="w-full rounded-lg border border-border bg-background px-4 py-2.5 text-sm text-foreground focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all h-24" placeholder="How can we help you?"></textarea>
                  </div>
                  <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/95 shadow-md shadow-primary/20 transition-all">
                    <Mail className="h-4 w-4" /> Send Message
                  </button>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12 px-6 bg-card transition-colors duration-300">
        <div className="mx-auto max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="flex h-7 w-7 items-center justify-center rounded bg-primary text-white">
              <Compass className="h-4 w-4" />
            </div>
            <span className="font-serif font-bold text-sm tracking-tight text-foreground">
              Career Compass AI
            </span>
            <span className="text-muted-foreground/30 mx-1">|</span>
            <img src="/vkrt-logo.png" alt="VKRT" className="h-6 w-auto opacity-70 hover:opacity-100 transition-opacity" />
          </div>
          <p className="text-xs text-muted-foreground">
            &copy; {new Date().getFullYear()} Career Compass AI. All rights reserved. Made for MBA placement acceleration.
          </p>
          <div className="flex items-center gap-6">
            <Link href="#" className="text-xs text-muted-foreground hover:text-foreground">Privacy Policy</Link>
            <Link href="#" className="text-xs text-muted-foreground hover:text-foreground">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
