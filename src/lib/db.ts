import fs from 'fs';
import path from 'path';
import os from 'os';

// Define DB file path dynamically to support serverless read-only filesystems
const DEFAULT_DB_PATH = path.join(process.cwd(), 'db.json');
const TEMP_DB_PATH = path.join(os.tmpdir(), 'career-compass-db.json');
let DB_FILE = DEFAULT_DB_PATH;

try {
  // Test if root directory is writable
  const testFile = path.join(process.cwd(), 'db-test.json');
  fs.writeFileSync(testFile, '{}');
  fs.unlinkSync(testFile);
} catch (e) {
  // If read-only (like Netlify/Vercel), copy default db.json to a writable temp path
  DB_FILE = TEMP_DB_PATH;
  try {
    if (!fs.existsSync(TEMP_DB_PATH) && fs.existsSync(DEFAULT_DB_PATH)) {
      fs.copyFileSync(DEFAULT_DB_PATH, TEMP_DB_PATH);
    }
  } catch (err) {
    console.error('Failed to copy db.json to temp directory:', err);
  }
}

// Interface structures
export interface Student {
  id: string;
  email: string;
  fullName: string;
  mbaYear: string;
  specialization: string;
  preferredCareer: string;
  cgpa?: string;
  internshipsCount?: number;
  internshipDetails?: string;
  workExperience?: string;
  liveProjects?: string;
  certificationsCount?: number;
  certifications?: string;
  workshops?: string;
  leadershipRoles?: string;
  competitions?: string;
  createdAt: string;
}

export interface SkillRating {
  [key: string]: number;
}

export interface Assessment {
  id: string;
  studentId: string;
  status: 'started' | 'completed';
  personalInfo: {
    fullName: string;
    email: string;
    mbaYear: string;
    specialization: string;
    cgpa?: string;
    preferredCareer: string;
  };
  experience: {
    internshipCount: number;
    internshipDetails: string;
    workExperience: string;
    liveProjects: string;
    certificationsCount: number;
    certificationNames: string;
    workshops: string;
    leadershipRoles: string;
    competitions: string;
  };
  techSkills: SkillRating;
  aiSkills: SkillRating;
  profSkills: SkillRating;
  domainSkills: SkillRating;
  result?: AssessmentResult;
  createdAt: string;
  completedAt?: string;
}

export interface AssessmentResult {
  careerReadinessScore: number;
  careerMatchPercent: number;
  topCareers: string[];
  strengths: string[];
  weaknesses: string[];
  skillGaps: string[];
  areasForImprovement: string[];
  techScore: number;
  aiScore: number;
  profScore: number;
  domainScore: number;
  roadmap: {
    day30: string[];
    day60: string[];
    day90: string[];
  };
  actionPlan30_60_90: string;
  mentorSummary: string;
}

export interface Activity {
  id: string;
  studentId: string;
  studentName: string;
  action:
    | 'registration'
    | 'login'
    | 'logout'
    | 'assessment_started'
    | 'assessment_completed'
    | 'report_generated'
    | 'report_downloaded'
    | 'profile_updated';
  timestamp: string;
}

export interface AdminSettings {
  questions: {
    [specialization: string]: { id: string; text: string }[];
  };
  careerRoles: {
    name: string;
    description: string;
    requiredSkills: string[];
  }[];
  scoringWeights: {
    academic: number;
    experience: number;
    skills: number;
    domain: number;
  };
}

export interface DatabaseSchema {
  students: Student[];
  assessments: Assessment[];
  activities: Activity[];
  settings: AdminSettings;
}

// Initial default seed database
const DEFAULT_DB: DatabaseSchema = {
  students: [],
  assessments: [],
  activities: [],
  settings: {
    scoringWeights: {
      academic: 15,
      experience: 25,
      skills: 35,
      domain: 25,
    },
    careerRoles: [
      { name: 'HR', description: 'Human Resource Management and Organizational Development', requiredSkills: ['Communication', 'Leadership', 'Emotional Intelligence'] },
      { name: 'Finance', description: 'Financial Analysis, Corporate Finance and Valuations', requiredSkills: ['Excel', 'SQL', 'Critical Thinking'] },
      { name: 'Marketing', description: 'Digital Marketing, Brand Management, and Consumer Analytics', requiredSkills: ['Communication', 'Creativity', 'Adaptability'] },
      { name: 'Operations', description: 'Process Optimization, Lean Quality Management, and Operations Strategy', requiredSkills: ['Problem Solving', 'Decision Making', 'Excel'] },
      { name: 'Business Analytics', description: 'Data Analysis, SQL Reporting, and Business Intelligence modeling', requiredSkills: ['SQL', 'Power BI', 'Python', 'Critical Thinking'] },
      { name: 'Supply Chain', description: 'Logistics Planning, Sourcing strategy, and Vendor management', requiredSkills: ['Negotiation', 'Problem Solving', 'Time Management'] },
      { name: 'Consulting', description: 'Strategy formulation, Management consulting, and Problem-solving audits', requiredSkills: ['Problem Solving', 'Critical Thinking', 'Communication'] },
      { name: 'Product Management', description: 'Product Lifecycle, Tech Product Roadmap, and Stakeholder leadership', requiredSkills: ['Leadership', 'Adaptability', 'Teamwork'] },
      { name: 'Entrepreneurship', description: 'Business Venture Creation, Startup leadership, and Scaling models', requiredSkills: ['Creativity', 'Decision Making', 'Negotiation'] }
    ],
    questions: {
      'HR': [
        { id: 'hr_1', text: 'How competent are you in Talent Acquisition and strategic Recruitment planning?' },
        { id: 'hr_2', text: 'Rate your understanding of Employee Relations and conflict resolution methodologies.' },
        { id: 'hr_3', text: 'How proficient are you in designing compensation structures and benefit programs?' },
        { id: 'hr_4', text: 'Rate your knowledge of employment laws, labor codes, and compliance standards.' },
        { id: 'hr_5', text: 'How familiar are you with HR Information Systems (HRIS) and HR analytics tools?' },
        { id: 'hr_6', text: 'Rate your ability to design employee training and organizational development workshops.' },
        { id: 'hr_7', text: 'Rate your competency in designing and executing Performance Management Systems.' }
      ],
      'Finance': [
        { id: 'fin_1', text: 'Rate your capacity to read, analyze, and interpret financial statements (Balance Sheet, P&L, Cash Flow).' },
        { id: 'fin_2', text: 'How well do you understand corporate finance foundations, capital budgeting, and NPV/IRR computations?' },
        { id: 'fin_3', text: 'Rate your knowledge of asset valuations, security analysis, and portfolio optimization.' },
        { id: 'fin_4', text: 'How confident are you in building financial forecasting models using Excel?' },
        { id: 'fin_5', text: 'Rate your understanding of Mergers & Acquisitions (M&A) processes, due diligence, and capital structuring.' },
        { id: 'fin_6', text: 'Rate your knowledge of corporate risk mitigation, financial derivatives, and hedging strategies.' },
        { id: 'fin_7', text: 'How well do you understand taxation planning, audit requirements, and corporate governance compliance?' }
      ],
      'Marketing': [
        { id: 'mkt_1', text: 'How skilled are you in conducting primary/secondary market research and modeling consumer behavior?' },
        { id: 'mkt_2', text: 'Rate your capacity to develop brand positioning, brand equity trackers, and core messaging portfolios.' },
        { id: 'mkt_3', text: 'How proficient are you in digital marketing optimization (Google Ads, SEO, content funnels, CRM metrics)?' },
        { id: 'mkt_4', text: 'Rate your understanding of pricing strategy modeling (elasticity, value-based pricing, bundling).' },
        { id: 'mkt_5', text: 'Rate your ability to design Integrated Marketing Communications (IMC) across offline and online channels.' },
        { id: 'mkt_6', text: 'How well do you understand B2B/B2C sales management pipelines and distribution channel layouts?' },
        { id: 'mkt_7', text: 'Rate your competency in planning product development life cycles, marketing launch checklists, and GTM plans.' }
      ],
      'Operations': [
        { id: 'ops_1', text: 'Rate your understanding of process layout designs, capacity utilization calculations, and bottleneck mitigation.' },
        { id: 'ops_2', text: 'How familiar are you with quality management standards (Six Sigma, Lean production, Kaizen, SPC)?' },
        { id: 'ops_3', text: 'Rate your proficiency in managing projects using Agile, Gantt chart systems, and project software.' },
        { id: 'ops_4', text: 'Rate your understanding of operations facility planning, plant locations, and line-balancing theory.' },
        { id: 'ops_5', text: 'How comfortable are you with queue modeling, service operations blueprints, and ticketing optimization?' },
        { id: 'ops_6', text: 'Rate your ability to construct operations strategies that align with company expansion and tech integration.' },
        { id: 'ops_7', text: 'How confident are you in managing inventory models (EOQ, safety stock, lead times)?' }
      ],
      'Business Analytics': [
        { id: 'ba_1', text: 'Rate your query building capability in SQL for joining tables, grouping aggregates, and data cleansing.' },
        { id: 'ba_2', text: 'How proficient are you in crafting dashboards and modeling data in Power BI or Tableau?' },
        { id: 'ba_3', text: 'Rate your skills in predictive modeling, statistical testing (t-tests, ANOVA), and regression analysis.' },
        { id: 'ba_4', text: 'Rate your familiarity with scripting in Python or R for data engineering and data wrangling.' },
        { id: 'ba_5', text: 'How effective are you in translating complex analytical outputs into executive-friendly business strategies?' },
        { id: 'ba_6', text: 'Rate your understanding of data warehousing concepts, schema setups (Star/Snowflake), and ETL pipelines.' },
        { id: 'ba_7', text: 'How comfortable are you in designing A/B testing methodologies and analyzing user conversion funnels?' }
      ],
      'Supply Chain': [
        { id: 'sc_1', text: 'Rate your understanding of logistics operations, multi-modal transport routing, and freight management.' },
        { id: 'sc_2', text: 'How proficient are you in utilizing demand forecasting mathematical models and supply planning matrices?' },
        { id: 'sc_3', text: 'Rate your competency in strategic procurement, supplier selection matrix designs, and negotiations.' },
        { id: 'sc_4', text: 'Rate your knowledge of import/export compliance, customs, tariff structures, and global freight risks.' },
        { id: 'sc_5', text: 'Rate your capacity to model and audit Total Cost to Serve (TCTS) metrics across warehousing channels.' },
        { id: 'sc_6', text: 'How familiar are you with Warehouse Management Systems (WMS) design, layout optimization, and sorting automations?' },
        { id: 'sc_7', text: 'Rate your understanding of supply chain network optimization models, supply chain resilience, and disaster recovery.' }
      ]
    }
  }
};

// Seed 10 mock students to make the admin portal feel alive instantly
const MOCK_STUDENTS: Student[] = [
  { id: 'stud_1', email: 'aarav.sharma@mba.edu', fullName: 'Aarav Sharma', mbaYear: '2027', specialization: 'Finance', preferredCareer: 'Finance', cgpa: '9.2', internshipsCount: 1, internshipDetails: 'Summer Intern at HDFC Bank', workExperience: '2 Years at TCS as Systems Engineer', liveProjects: 'Financial Statement Modeling for local NGO', certificationsCount: 2, certifications: 'CFA Level 1, NISM Mutual Fund', workshops: 'Financial Valuations Workshop', leadershipRoles: 'Vice President, Finance Club', competitions: 'Runner Up, national stock trading competition', createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_2', email: 'priya.patel@mba.edu', fullName: 'Priya Patel', mbaYear: '2026', specialization: 'Marketing', preferredCareer: 'Marketing', cgpa: '8.8', internshipsCount: 2, internshipDetails: 'Digital Marketing Intern at Nykaa', workExperience: '1 Year at Brand Solutions agency', liveProjects: 'GTM Strategy for local sustainable brand', certificationsCount: 1, certifications: 'Google Analytics certification', workshops: 'SEO and Copywriting bootcamp', leadershipRoles: 'Social Media coordinator', competitions: 'Finalist in L\'Oreal Brandstorm', createdAt: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_3', email: 'rohan.das@mba.edu', fullName: 'Rohan Das', mbaYear: '2026', specialization: 'Business Analytics', preferredCareer: 'Business Analytics', cgpa: '9.5', internshipsCount: 1, internshipDetails: 'Data Analyst Intern at Mu Sigma', workExperience: '3 Years at Cognizant in Data Warehousing', liveProjects: 'Customer Churn modeling for local retail shop', certificationsCount: 3, certifications: 'SQL Intermediate (HackerRank), Power BI Desktop, Python for Data Science', workshops: 'Machine Learning Masterclass', leadershipRoles: 'Coordinator, Analytics Cell', competitions: 'Winner, Inter-college Hackathon', createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_4', email: 'isha.iyer@mba.edu', fullName: 'Isha Iyer', mbaYear: '2027', specialization: 'HR', preferredCareer: 'HR', cgpa: '8.5', internshipsCount: 1, internshipDetails: 'HR Intern at Reliance Industries', workExperience: 'Fresh Graduate', liveProjects: 'Employee engagement survey review', certificationsCount: 1, certifications: 'SHRM CP prep certificate', workshops: 'Negotiation Skills Seminar', leadershipRoles: 'Student Mentor', competitions: 'Best Paper Presentation at HR Conclave', createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_5', email: 'vikram.singh@mba.edu', fullName: 'Vikram Singh', mbaYear: '2026', specialization: 'Operations', preferredCareer: 'Operations', cgpa: '8.9', internshipsCount: 1, internshipDetails: 'Operations Intern at Amazon Fulfilment', workExperience: '4 Years in Automotive Manufacturing (Maruti)', liveProjects: 'Layout streamlining of assembly line', certificationsCount: 2, certifications: 'Six Sigma Green Belt, ASQ CSSGB', workshops: 'Lean Manufacturing bootcamp', leadershipRoles: 'Mess Committee President', competitions: 'Operations Case Study finalist', createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_6', email: 'kabir.mehta@mba.edu', fullName: 'Kabir Mehta', mbaYear: '2026', specialization: 'Supply Chain', preferredCareer: 'Supply Chain', cgpa: '9.0', internshipsCount: 1, internshipDetails: 'Logistics Intern at DHL Supply Chain', workExperience: '2.5 Years at Mahindra Logistics', liveProjects: 'Route consolidation project for regional distributor', certificationsCount: 1, certifications: 'APICS CSCP introductory module', workshops: 'Warehouse Optimization webinar', leadershipRoles: 'Hostel warden student representative', competitions: 'Supply Chain game simulation runner-up', createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_7', email: 'ananya.sen@mba.edu', fullName: 'Ananya Sen', mbaYear: '2026', specialization: 'Finance', preferredCareer: 'Consulting', cgpa: '9.4', internshipsCount: 2, internshipDetails: 'Summer Intern at McKinsey & Co', workExperience: '1.5 Years at Ernst & Young in Advisory', liveProjects: 'Market entry roadmap for tech startup', certificationsCount: 1, certifications: 'Financial Modeling & Valuation Analyst (FMVA)', workshops: 'Case interview frameworks training', leadershipRoles: 'General Secretary, Placement Committee', competitions: 'Winner, National Case Study Contest', createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_8', email: 'siddharth.nair@mba.edu', fullName: 'Siddharth Nair', mbaYear: '2026', specialization: 'Marketing', preferredCareer: 'Product Management', cgpa: '9.1', internshipsCount: 1, internshipDetails: 'Product Intern at Swiggy', workExperience: '3 Years as Fullstack Developer at Infosys', liveProjects: 'Designed local vendor food aggregator widget', certificationsCount: 2, certifications: 'Certified Scrum Product Owner (CSPO), SQL Basic', workshops: 'UX/UI Foundations seminar', leadershipRoles: 'President, Tech Entrepreneurship Cell', competitions: 'Winner, Startup Pitch Fest', createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_9', email: 'meera.krishnan@mba.edu', fullName: 'Meera Krishnan', mbaYear: '2027', specialization: 'HR', preferredCareer: 'Entrepreneurship', cgpa: '8.7', internshipsCount: 1, internshipDetails: 'Founder at clothing resale startup', workExperience: '1 Year at Family Business', liveProjects: 'Feasibility analysis of organic skincare', certificationsCount: 0, certifications: '', workshops: 'Design Thinking intensive', leadershipRoles: 'Club representative', competitions: 'Finalist, Shark Tank campus chapter', createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'stud_10', email: 'rahul.gupta@mba.edu', fullName: 'Rahul Gupta', mbaYear: '2026', specialization: 'Business Analytics', preferredCareer: 'Consulting', cgpa: '9.3', internshipsCount: 1, internshipDetails: 'Consulting Intern at BCG', workExperience: '2 Years at Deloitte', liveProjects: 'Digitization dashboard of supply chain', certificationsCount: 2, certifications: 'Tableau Certified Associate, Excel Advanced Expert', workshops: 'Problem Solving Methodologies workshop', leadershipRoles: 'Chief Editor, Campus Magazine', competitions: 'Winner, case analysis competition', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() }
];

DEFAULT_DB.students = MOCK_STUDENTS;

// Initialize mock activities to match logins, assessments, etc.
const MOCK_ACTIVITIES: Activity[] = [
  { id: 'act_1', studentId: 'stud_1', studentName: 'Aarav Sharma', action: 'registration', timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'act_2', studentId: 'stud_1', studentName: 'Aarav Sharma', action: 'login', timestamp: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000 + 5 * 60 * 1000).toISOString() },
  { id: 'act_3', studentId: 'stud_2', studentName: 'Priya Patel', action: 'registration', timestamp: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'act_4', studentId: 'stud_3', studentName: 'Rohan Das', action: 'registration', timestamp: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'act_5', studentId: 'stud_3', studentName: 'Rohan Das', action: 'assessment_started', timestamp: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000 + 10 * 60 * 1000).toISOString() },
  { id: 'act_6', studentId: 'stud_4', studentName: 'Isha Iyer', action: 'registration', timestamp: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
  { id: 'act_7', studentId: 'stud_5', studentName: 'Vikram Singh', action: 'registration', timestamp: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString() }
];

DEFAULT_DB.activities = MOCK_ACTIVITIES;

/**
 * Reads database schema from db.json file
 */
export function readDB(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    // Write default database configuration
    fs.writeFileSync(DB_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
    return DEFAULT_DB;
  }
  try {
    const data = fs.readFileSync(DB_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Failed to parse database file, falling back to default', error);
    return DEFAULT_DB;
  }
}

/**
 * Writes database schema to db.json file
 */
export function writeDB(db: DatabaseSchema): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (error) {
    console.error('Failed to write database file', error);
  }
}

/**
 * Adds an audit activity log entry
 */
export function logActivity(
  studentId: string,
  studentName: string,
  action: Activity['action']
): void {
  const db = readDB();
  const newActivity: Activity = {
    id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
    studentId,
    studentName,
    action,
    timestamp: new Date().toISOString(),
  };
  db.activities.unshift(newActivity); // Add to beginning
  writeDB(db);
}
