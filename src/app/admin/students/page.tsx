'use client';

import { useState, useEffect } from 'react';
import { Search, Filter, Plus, Edit2, Trash2, Eye, Download, X, AlertTriangle, RefreshCw } from 'lucide-react';

interface Student {
  id: string;
  fullName: string;
  email: string;
  mbaYear: string;
  specialization: string;
  preferredCareer: string;
  cgpa?: string;
  createdAt: string;
  // Dynamic fields fetched from assessments
  careerScore?: number;
  status?: string;
}

export default function StudentManagement() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterSpec, setFilterSpec] = useState('');
  const [filterCareer, setFilterCareer] = useState('');

  // Dialog states
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [editStudent, setEditStudent] = useState<Student | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Form states
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    mbaYear: '2026',
    specialization: 'Finance',
    preferredCareer: 'Finance',
    cgpa: '',
  });

  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/db/students?search=${search}&specialization=${filterSpec}&career=${filterCareer}`);
      const data = await res.json();

      // Gather completed assessments to show career score & status
      const assRes = await fetch('/api/db/assessments');
      const assData = await assRes.json();
      const assessments = assData.assessments || [];

      const list: Student[] = (data.students || []).map((s: Student) => {
        // Find latest completed assessment for student
        const completed = assessments
          .filter((a: any) => a.studentId === s.id && a.status === 'completed')
          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

        const inProgress = assessments.find((a: any) => a.studentId === s.id && a.status === 'started');

        return {
          ...s,
          careerScore: completed?.result?.careerReadinessScore,
          status: completed ? 'completed' : inProgress ? 'started' : 'not_started'
        };
      });

      setStudents(list);
    } catch (err) {
      console.error('Failed to get student list:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [search, filterSpec, filterCareer]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    const payload = editStudent ? { ...form, id: editStudent.id } : form;

    try {
      const res = await fetch('/api/db/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Failed to save student.');
      } else {
        setAddOpen(false);
        setEditStudent(null);
        resetForm();
        fetchStudents();
      }
    } catch (err) {
      setFormError('An unexpected error occurred.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/db/students?id=${deleteId}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setDeleteId(null);
        fetchStudents();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete student.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const resetForm = () => {
    setForm({
      fullName: '',
      email: '',
      mbaYear: '2026',
      specialization: 'Finance',
      preferredCareer: 'Finance',
      cgpa: '',
    });
    setFormError('');
  };

  const openEdit = (s: Student) => {
    setEditStudent(s);
    setForm({
      fullName: s.fullName,
      email: s.email,
      mbaYear: s.mbaYear,
      specialization: s.specialization,
      preferredCareer: s.preferredCareer,
      cgpa: s.cgpa || '',
    });
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'MBA Year', 'Specialization', 'Preferred Career', 'CGPA', 'Readiness Score', 'Status'];
    const rows = students.map(s => [
      s.id,
      s.fullName,
      s.email,
      s.mbaYear,
      s.specialization,
      s.preferredCareer,
      s.cgpa || 'N/A',
      s.careerScore !== undefined ? `${s.careerScore}%` : 'N/A',
      s.status || 'not_started'
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Student_Data_Export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const specs = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain'];
  const careers = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain', 'Consulting', 'Product Management', 'Entrepreneurship'];

  return (
    <div className="space-y-6">
      {/* Title block */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold tracking-tight">Student Data Management</h1>
          <p className="text-sm text-muted-foreground">Search, register, customize, and edit student candidate files.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary transition-all"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={() => { resetForm(); setAddOpen(true); }}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow shadow-primary/25"
          >
            <Plus className="h-4 w-4" /> Add Student
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 rounded-xl border border-white/5 bg-card/40">
        <div className="relative">
          <Search className="absolute left-3 top-2.5 h-4.5 w-4.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by Name or Email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
          />
        </div>

        <div>
          <select
            value={filterSpec}
            onChange={(e) => setFilterSpec(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
          >
            <option value="">All Specializations</option>
            {specs.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div>
          <select
            value={filterCareer}
            onChange={(e) => setFilterCareer(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
          >
            <option value="">All Career Paths</option>
            {careers.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Main Table */}
      <div className="rounded-xl border border-white/5 bg-card/40 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20 text-muted-foreground">
            <RefreshCw className="h-6 w-6 text-primary animate-spin" />
            <span className="ml-2 text-sm">Synchronizing profiles...</span>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground text-sm">
            No student files match the search criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/2 bg-opacity-10 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  <th className="px-6 py-3">Student Name</th>
                  <th className="px-6 py-3">MBA Specialization</th>
                  <th className="px-6 py-3">Preferred Career</th>
                  <th className="px-6 py-3">Ready Score</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-sm text-foreground">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-white/2 transition-colors">
                    <td className="px-6 py-4">
                      <div className="space-y-0.5">
                        <span className="font-semibold">{s.fullName}</span>
                        <p className="text-xs text-muted-foreground">{s.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">{s.specialization}</td>
                    <td className="px-6 py-4">{s.preferredCareer}</td>
                    <td className="px-6 py-4">
                      {s.careerScore !== undefined ? (
                        <span className="font-bold text-primary">{s.careerScore}%</span>
                      ) : (
                        <span className="text-muted-foreground text-xs">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${s.status === 'completed' ? 'bg-green-500/10 border-green-500/20 text-green-400' : s.status === 'started' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 'bg-white/5 border-white/10 text-muted-foreground'}`}>
                        {s.status === 'completed' ? 'evaluated' : s.status === 'started' ? 'in progress' : 'not started'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => setViewStudent(s)} className="p-1.5 hover:bg-secondary rounded text-muted-foreground hover:text-foreground" title="View details">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button onClick={() => openEdit(s)} className="p-1.5 hover:bg-secondary rounded text-muted-foreground hover:text-foreground" title="Edit Profile">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        {/* DELETE ACCESS RESTRICTED TO ADMIN */}
                        <button onClick={() => setDeleteId(s.id)} className="p-1.5 hover:bg-red-500/10 rounded text-red-400 hover:text-red-300" title="Delete Profile">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* VIEW DIALOG */}
      {viewStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl glass-card border border-white/10 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-serif text-xl font-bold">Student Record Audit</h3>
              <button onClick={() => setViewStudent(null)} className="p-1 hover:bg-secondary rounded text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Candidate Name</span>
                <p className="font-semibold text-foreground">{viewStudent.fullName}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Email Address</span>
                <p className="font-semibold text-foreground break-all">{viewStudent.email}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Graduation Class</span>
                <p className="font-semibold text-foreground">Class of {viewStudent.mbaYear}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">MBA Specialization</span>
                <p className="font-semibold text-foreground">{viewStudent.specialization}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">CGPA Score</span>
                <p className="font-semibold text-foreground">{viewStudent.cgpa || 'N/A'}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Preferred Career Goal</span>
                <p className="font-semibold text-foreground">{viewStudent.preferredCareer}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Readiness Status</span>
                <p className="font-semibold text-foreground capitalize">{viewStudent.status?.replace('_', ' ')}</p>
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Readiness Score</span>
                <p className="font-semibold text-primary">{viewStudent.careerScore !== undefined ? `${viewStudent.careerScore}%` : 'N/A'}</p>
              </div>
            </div>
            <button onClick={() => setViewStudent(null)} className="w-full rounded-lg bg-secondary py-2 text-sm font-semibold hover:bg-secondary/80">Close view</button>
          </div>
        </div>
      )}

      {/* ADD/EDIT DIALOG */}
      {(addOpen || editStudent) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl glass-card border border-white/10 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <h3 className="font-serif text-xl font-bold">{editStudent ? 'Edit Student Profile' : 'Register Student File'}</h3>
              <button onClick={() => { setAddOpen(false); setEditStudent(null); resetForm(); }} className="p-1 hover:bg-secondary rounded text-muted-foreground hover:text-foreground">
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveStudent} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Full Name</label>
                  <input type="text" name="fullName" required value={form.fullName} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Email</label>
                  <input type="email" name="email" required value={form.email} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">MBA Year</label>
                  <select name="mbaYear" value={form.mbaYear} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all">
                    <option value="2025">2025</option>
                    <option value="2026">2026</option>
                    <option value="2027">2027</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">CGPA (Optional)</label>
                  <input type="text" name="cgpa" value={form.cgpa} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all" placeholder="e.g. 9.0" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Specialization</label>
                  <select name="specialization" value={form.specialization} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all">
                    {specs.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground uppercase mb-1">Preferred Career</label>
                  <select name="preferredCareer" value={form.preferredCareer} onChange={handleInputChange} className="w-full rounded-lg border border-border bg-background px-3 py-1.5 text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all">
                    {careers.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => { setAddOpen(false); setEditStudent(null); resetForm(); }} className="flex-1 rounded-lg border border-border bg-secondary py-2 text-sm font-semibold hover:bg-secondary/80">Cancel</button>
                <button type="submit" disabled={formLoading} className="flex-1 rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 shadow shadow-primary/20">
                  {formLoading ? 'Saving...' : 'Save File'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM DIALOG */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl glass-card border border-red-500/20 p-6 space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-lg font-bold">Confirm Deletion</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Are you absolutely sure? This will delete the student profile and all their generated AI readiness reports. This action is irreversible.
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="flex-1 rounded-lg border border-border bg-secondary py-2 text-sm font-semibold hover:bg-secondary/80">Cancel</button>
              <button onClick={handleDelete} className="flex-1 rounded-lg bg-red-500 py-2 text-sm font-semibold text-white hover:bg-red-600 shadow shadow-red-500/10">Delete Permanent</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
