'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, History, Clock, RefreshCw, Eye, ArrowDownToLine, CheckSquare, LogIn, UserPlus } from 'lucide-react';

interface ActivityLog {
  id: string;
  studentId: string;
  studentName: string;
  action: string;
  timestamp: string;
}

export default function ActivityTracker() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterAction, setFilterAction] = useState('');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/db/activities');
      const data = await res.json();
      const list: ActivityLog[] = data.activities || [];
      setLogs(list);
      setFilteredLogs(list);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    let result = logs;

    if (search) {
      result = result.filter(l =>
        l.studentName.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (filterAction) {
      result = result.filter(l => l.action === filterAction);
    }

    setFilteredLogs(result);
  }, [search, filterAction, logs]);

  const getActionBadge = (action: string) => {
    switch (action) {
      case 'registration':
        return { label: 'Registration', color: 'bg-green-500/10 border-green-500/20 text-green-400', icon: UserPlus };
      case 'login':
        return { label: 'Login', color: 'bg-blue-500/10 border-blue-500/20 text-blue-400', icon: LogIn };
      case 'logout':
        return { label: 'Logout', color: 'bg-white/5 border-white/10 text-muted-foreground', icon: LogIn };
      case 'assessment_started':
        return { label: 'Assessment Started', color: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400', icon: Clock };
      case 'assessment_completed':
        return { label: 'Assessment Completed', color: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', icon: CheckSquare };
      case 'report_generated':
        return { label: 'Report Generated', color: 'bg-fuchsia-500/10 border-fuchsia-500/20 text-fuchsia-400', icon: History };
      case 'report_downloaded':
        return { label: 'Report Downloaded', color: 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400', icon: ArrowDownToLine };
      case 'profile_updated':
        return { label: 'Profile Updated', color: 'bg-violet-500/10 border-violet-500/20 text-violet-400', icon: Eye };
      default:
        return { label: action, color: 'bg-white/5 border-white/10 text-foreground', icon: History };
    }
  };

  const actionTypes = [
    { label: 'Registrations', value: 'registration' },
    { label: 'Logins', value: 'login' },
    { label: 'Logouts', value: 'logout' },
    { label: 'Started Assessment', value: 'assessment_started' },
    { label: 'Completed Assessment', value: 'assessment_completed' },
    { label: 'Generated Report', value: 'report_generated' },
    { label: 'Downloaded Report', value: 'report_downloaded' },
    { label: 'Updated Profiles', value: 'profile_updated' }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold tracking-tight">Student Activity Log</h1>
          <p className="text-sm text-muted-foreground">Monitor system audits, session checks, assessment submission logs, and PDF downloads.</p>
        </div>
        <button
          onClick={fetchLogs}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary transition-all"
        >
          <RefreshCw className="h-4 w-4" /> Refresh Audit
        </button>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl border border-white/5 bg-card/40">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by Student Name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        <div>
          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
          >
            <option value="">All Action Types</option>
            {actionTypes.map(act => (
              <option key={act.value} value={act.value}>{act.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity Timeline Table */}
      <div className="rounded-xl border border-white/5 bg-card/40 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <RefreshCw className="h-6 w-6 text-primary animate-spin" />
            <span className="ml-2 text-sm">Synchronizing logs...</span>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground text-sm">
            No system activity logs found.
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredLogs.map((l) => {
              const badge = getActionBadge(l.action);
              const Icon = badge.icon;
              return (
                <div key={l.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/2 transition-colors">
                  <div className="flex items-start gap-4">
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center border shrink-0 ${badge.color}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="space-y-0.5">
                      <h4 className="font-semibold text-sm">{l.studentName}</h4>
                      <p className="text-xs text-muted-foreground">Student ID: {l.studentId}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:text-right sm:justify-end">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded border font-semibold tracking-wide ${badge.color}`}>
                      {badge.label}
                    </span>
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />
                      <span>
                        {new Date(l.timestamp).toLocaleDateString()} at{' '}
                        {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
