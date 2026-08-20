'use client';

import { useState, useRef } from 'react';
import { Upload, Download, FileText, CheckCircle2, AlertCircle, RefreshCw, Layers } from 'lucide-react';

interface ParsedRecord {
  studentId?: string;
  name: string;
  email: string;
  mbaYear: string;
  specialization: string;
  preferredCareer: string;
  cgpa?: string;
  internshipDetails?: string;
  certifications?: string;
  // Validation status
  isValid: boolean;
  errors: string[];
  isDuplicate: boolean;
}

export default function StudentImport() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState<ParsedRecord[]>([]);
  const [importSummary, setImportSummary] = useState<any>(null);
  const [progress, setProgress] = useState<number | null>(null);

  const downloadSampleTemplate = () => {
    const headers = ['Student ID', 'Name', 'Email', 'MBA Year', 'Specialization', 'Preferred Career', 'CGPA', 'Internship Details', 'Certifications'];
    const sampleRows = [
      ['stud_101', 'Aman Verma', 'aman.verma@mba.edu', '2026', 'Finance', 'Finance', '9.1', 'Finance Intern at ICICI', 'CFA Level 1'],
      ['stud_102', 'Kiran Shah', 'kiran.shah@mba.edu', '2027', 'Marketing', 'Marketing', '8.5', 'Digital Intern at Shopify', 'Google Ads Core']
    ];

    const csvContent = [headers.join(','), ...sampleRows.map(r => r.map(val => `"${val}"`).join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'Career_Compass_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  // Parses CSV or Excel sheets
  const processFile = async (file: File) => {
    setLoading(true);
    setImportSummary(null);
    setRecords([]);

    const ext = file.name.split('.').pop()?.toLowerCase();

    try {
      // Fetch current student emails for duplicate checking
      const res = await fetch('/api/db/students');
      const data = await res.json();
      const existingStudents = data.students || [];
      const existingEmails = new Set<string>(existingStudents.map((s: any) => s.email.toLowerCase()));

      if (ext === 'csv') {
        const text = await file.text();
        parseCSV(text, existingEmails);
      } else if (ext === 'xlsx') {
        const XLSX = await import('xlsx');
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(buffer, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[];

        parseExcelArray(jsonData, existingEmails);
      } else {
        alert('Unsupported file format. Please upload .csv or .xlsx spreadsheets.');
      }
    } catch (err) {
      console.error(err);
      alert('Error parsing document. Verify file syntax.');
    } finally {
      setLoading(false);
    }
  };

  const parseCSV = (csvText: string, existingEmails: Set<string>) => {
    // Basic CSV parser
    const lines = csvText.split('\n');
    if (lines.length <= 1) return;

    const headers = lines[0].split(',').map(h => h.trim().replace(/^["']|["']$/g, ''));
    const parsed: ParsedRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;

      // Handle commas inside quotes
      const matches = lines[i].match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g);
      const cols = matches ? matches.map(c => c.trim().replace(/^["']|["']$/g, '')) : lines[i].split(',');

      const record: any = {};
      headers.forEach((header, index) => {
        const key = getStandardHeaderKey(header);
        if (key) {
          record[key] = cols[index] || '';
        }
      });

      parsed.push(validateRecord(record, existingEmails));
    }
    setRecords(parsed);
  };

  const parseExcelArray = (rows: any[], existingEmails: Set<string>) => {
    if (rows.length <= 1) return;
    const headers = rows[0].map((h: any) => String(h).trim());
    const parsed: ParsedRecord[] = [];

    for (let i = 1; i < rows.length; i++) {
      const cols = rows[i];
      if (!cols || cols.length === 0) continue;

      const record: any = {};
      headers.forEach((header: string, index: number) => {
        const key = getStandardHeaderKey(header);
        if (key) {
          record[key] = cols[index] !== undefined ? String(cols[index]).trim() : '';
        }
      });

      parsed.push(validateRecord(record, existingEmails));
    }
    setRecords(parsed);
  };

  const getStandardHeaderKey = (header: string): string | null => {
    const h = header.toLowerCase().replace(/[\s_-]/g, '');
    if (h.includes('studentid') || h.includes('id')) return 'studentId';
    if (h.includes('name')) return 'name';
    if (h.includes('email')) return 'email';
    if (h.includes('year') || h.includes('grad')) return 'mbaYear';
    if (h.includes('special')) return 'specialization';
    if (h.includes('career') || h.includes('pref')) return 'preferredCareer';
    if (h.includes('cgpa') || h.includes('grade')) return 'cgpa';
    if (h.includes('intern')) return 'internshipDetails';
    if (h.includes('cert')) return 'certifications';
    return null;
  };

  const validateRecord = (record: any, existingEmails: Set<string>): ParsedRecord => {
    const errors: string[] = [];
    const name = record.name || '';
    const email = record.email || '';
    const mbaYear = record.mbaYear || '2026';
    const specialization = record.specialization || '';
    const preferredCareer = record.preferredCareer || '';

    // Check required fields
    if (!name) errors.push('Missing Student Name');
    if (!email) {
      errors.push('Missing Email Address');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.push('Invalid Email syntax');
    }

    const specs = ['HR', 'Finance', 'Marketing', 'Operations', 'Business Analytics', 'Supply Chain'];
    if (!specialization) {
      errors.push('Missing Specialization');
    } else if (!specs.includes(specialization)) {
      errors.push(`Invalid specialization. Must be one of: ${specs.join(', ')}`);
    }

    if (!preferredCareer) errors.push('Missing Preferred Career');

    const isDuplicate = existingEmails.has(email.toLowerCase());

    return {
      studentId: record.studentId,
      name,
      email,
      mbaYear,
      specialization,
      preferredCareer,
      cgpa: record.cgpa,
      internshipDetails: record.internshipDetails,
      certifications: record.certifications,
      isValid: errors.length === 0,
      errors,
      isDuplicate
    };
  };

  // Submit data to database
  const executeImport = async () => {
    const validRecords = records.filter(r => r.isValid);
    if (validRecords.length === 0) {
      alert('No valid records found to import.');
      return;
    }

    setProgress(0);
    let added = 0;
    let updated = 0;

    try {
      // Loop and post to database
      for (let i = 0; i < validRecords.length; i++) {
        const record = validRecords[i];
        
        // Find existing student by email to get their ID if duplicate
        let studentId = undefined;
        if (record.isDuplicate) {
          const checkRes = await fetch(`/api/db/students?search=${record.email.toLowerCase()}`);
          const checkData = await checkRes.json();
          if (checkData.students && checkData.students[0]) {
            studentId = checkData.students[0].id;
          }
        }

        const payload = {
          id: studentId, // triggers edit if exists
          fullName: record.name,
          email: record.email,
          mbaYear: record.mbaYear,
          specialization: record.specialization,
          preferredCareer: record.preferredCareer,
          cgpa: record.cgpa,
        };

        const res = await fetch('/api/db/students', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });

        if (res.ok) {
          if (record.isDuplicate) {
            updated++;
          } else {
            added++;
          }
        }
        setProgress(Math.round(((i + 1) / validRecords.length) * 100));
      }

      setImportSummary({
        total: validRecords.length,
        added,
        updated,
        skipped: records.length - validRecords.length
      });

      // Clear preview list
      setRecords([]);

    } catch (err) {
      console.error(err);
      alert('Error occurred during database execution.');
    } finally {
      setProgress(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="font-serif text-3xl font-bold tracking-tight">Student Data Import</h1>
          <p className="text-sm text-muted-foreground">Upload Excel spreadsheets or CSV rosters, validate records, and merge profiles.</p>
        </div>
        <button
          onClick={downloadSampleTemplate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-secondary transition-all"
        >
          <Download className="h-4 w-4" /> Sample Template
        </button>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`p-12 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${dragActive ? 'border-primary bg-primary/5' : 'border-white/10 bg-card/20 hover:border-white/20'}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx"
          onChange={handleFileChange}
          className="hidden"
        />
        {loading ? (
          <div className="space-y-3">
            <RefreshCw className="h-10 w-10 text-primary animate-spin mx-auto" />
            <p className="text-sm text-muted-foreground">Parsing data records...</p>
          </div>
        ) : (
          <div className="space-y-3 max-w-sm mx-auto">
            <div className="h-12 w-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto">
              <Upload className="h-6 w-6" />
            </div>
            <h3 className="font-semibold text-base">Upload CSV or Excel file</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Drag and drop your roster here, or click to browse files. Supports .csv and .xlsx spreadsheets.
            </p>
          </div>
        )}
      </div>

      {/* Progress display */}
      {progress !== null && (
        <div className="p-6 rounded-xl border border-white/5 bg-card/40 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="flex items-center gap-1.5"><RefreshCw className="h-3.5 w-3.5 animate-spin text-primary" /> Importing records to database...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full transition-all duration-200" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {/* Import summary card */}
      {importSummary && (
        <div className="p-6 rounded-2xl border border-green-500/20 bg-green-500/5 grid grid-cols-2 md:grid-cols-4 gap-6 items-center">
          <div className="space-y-1">
            <span className="text-[10px] text-green-400 font-bold uppercase tracking-wider block">Import Completed</span>
            <span className="text-2xl font-bold flex items-center gap-1.5"><CheckCircle2 className="h-5 w-5 text-green-500" /> Success</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-muted-foreground">New Registered</span>
            <p className="text-xl font-bold">{importSummary.added} students</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-muted-foreground">Existing Updated</span>
            <p className="text-xl font-bold">{importSummary.updated} files</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-xs text-muted-foreground">Skipped (Errors)</span>
            <p className="text-xl font-bold text-yellow-400">{importSummary.skipped} rows</p>
          </div>
        </div>
      )}

      {/* Preview Table */}
      {records.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold">Import Data Preview ({records.length} records)</h3>
            <button
              onClick={executeImport}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/95 transition-all shadow"
            >
              <Layers className="h-4.5 w-4.5" /> Import Valid Records
            </button>
          </div>

          <div className="rounded-xl border border-white/5 bg-card/40 overflow-hidden">
            <div className="overflow-x-auto max-h-96">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-[#121214] border-b border-white/5 text-xs font-semibold text-muted-foreground uppercase tracking-wider z-10">
                  <tr>
                    <th className="px-6 py-3">Roster Name</th>
                    <th className="px-6 py-3">Email Address</th>
                    <th className="px-6 py-3">Specialization</th>
                    <th className="px-6 py-3">Preferred Career</th>
                    <th className="px-6 py-3">Status Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm text-foreground">
                  {records.map((r, idx) => (
                    <tr key={idx} className={`hover:bg-white/2 transition-colors ${!r.isValid ? 'bg-red-500/5' : ''}`}>
                      <td className="px-6 py-4 font-semibold">{r.name || <span className="text-red-400 italic">None</span>}</td>
                      <td className="px-6 py-4">{r.email || <span className="text-red-400 italic">None</span>}</td>
                      <td className="px-6 py-4">{r.specialization}</td>
                      <td className="px-6 py-4">{r.preferredCareer}</td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {r.isDuplicate && r.isValid && (
                            <span className="text-[10px] bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-semibold px-2 py-0.5 rounded">
                              Duplicate (Will Update)
                            </span>
                          )}
                          {r.isValid && !r.isDuplicate && (
                            <span className="text-[10px] bg-green-500/10 border border-green-500/20 text-green-400 font-semibold px-2 py-0.5 rounded">
                              New Record
                            </span>
                          )}
                          {!r.isValid && r.errors.map((err, eIdx) => (
                            <span key={eIdx} className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 font-semibold px-2 py-0.5 rounded flex items-center gap-1">
                              <AlertCircle className="h-3 w-3" /> {err}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
