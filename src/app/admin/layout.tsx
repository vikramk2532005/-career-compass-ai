'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Compass, LayoutDashboard, Users, FileSpreadsheet, History, BarChart3, Settings, LogOut, Shield, Menu, X, Sun, Moon } from 'lucide-react';

interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: 'student' | 'admin';
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(true);

  useEffect(() => {
    async function checkAdminSession() {
      if (pathname === '/admin/login') {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch('/api/auth/session');
        const data = await res.json();

        if (!data.session || data.session.role !== 'admin') {
          router.push('/admin/login');
          return;
        }

        setSession(data.session);
      } catch (err) {
        console.error('Admin session validation failed:', err);
        router.push('/admin/login');
      } finally {
        setLoading(false);
      }
    }

    checkAdminSession();
  }, [pathname, router]);

  // Sync theme
  useEffect(() => {
    const isDark = document.documentElement.classList.contains('dark');
    setDarkMode(isDark);
  }, []);

  const toggleTheme = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#09090b] text-foreground">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <p className="ml-3 text-sm text-muted-foreground">Authenticating admin session...</p>
      </div>
    );
  }

  // If login route, don't show the layout frame
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const sidebarLinks = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Student Data', href: '/admin/students', icon: Users },
    { name: 'Data Import', href: '/admin/import', icon: FileSpreadsheet },
    { name: 'Activity Log', href: '/admin/activity', icon: History },
    { name: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground transition-colors duration-300">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-white/5 bg-card/60 backdrop-blur-md shrink-0">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-white/5">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow shadow-primary/25">
            <Compass className="h-4.5 w-4.5" />
          </div>
          <span className="font-serif font-bold text-sm tracking-tight text-foreground">
            Compass Admin <span className="text-xs text-primary font-sans font-normal italic">console</span>
          </span>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-grow p-4 space-y-1.5">
          {sidebarLinks.map((link) => {
            const isActive = pathname === link.href;
            const Icon = link.icon;
            return (
              <Link
                key={link.name}
                href={link.href}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-primary text-primary-foreground shadow shadow-primary/10' : 'text-muted-foreground hover:bg-secondary hover:text-foreground'}`}
              >
                <Icon className="h-4.5 w-4.5" />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-3">
            <span className="flex items-center gap-1"><Shield className="h-3 w-3 text-primary" /> Admin Mode</span>
            <button onClick={toggleTheme} className="p-1 hover:bg-secondary rounded">
              {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
          </div>
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
          >
            <LogOut className="h-4.5 w-4.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Container */}
      <div className="flex-grow flex flex-col min-h-screen min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden h-16 border-b border-white/5 bg-card/60 backdrop-blur-md flex items-center justify-between px-4 z-20 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded bg-primary text-white">
              <Compass className="h-4.5 w-4.5" />
            </div>
            <span className="font-serif font-bold text-sm">Compass Admin</span>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={toggleTheme} className="p-2 hover:bg-secondary rounded">
              {darkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
            </button>
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 hover:bg-secondary rounded"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Nav overlay */}
        {mobileOpen && (
          <div className="lg:hidden border-b border-white/5 bg-card px-4 py-4 space-y-3 transition-colors duration-300">
            {sidebarLinks.map((link) => {
              const isActive = pathname === link.href;
              const Icon = link.icon;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-secondary'}`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  {link.name}
                </Link>
              );
            })}
            <div className="h-px bg-white/5 my-2" />
            <button
              onClick={() => {
                setMobileOpen(false);
                handleLogout();
              }}
              className="flex w-full items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium text-red-400 hover:bg-red-500/10"
            >
              <LogOut className="h-4.5 w-4.5" />
              Logout
            </button>
          </div>
        )}

        {/* Content Pane */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl w-full mx-auto relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}

// Simple loader helper
function RefreshCw(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 16h5v5" />
    </svg>
  );
}
