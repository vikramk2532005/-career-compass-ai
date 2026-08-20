export interface WeeklyRoadmapItem {
  week: number;
  title: string;
  tasks: string[];
  tools: string[];
  resources: string[];
}

export interface RoadmapPhase {
  title: string;
  goal: string;
  weeks: WeeklyRoadmapItem[];
  project: {
    title: string;
    description: string;
  };
  outcome: string;
}

export interface RoadmapResult {
  role: string;
  specialization: string;
  education: string;
  skillLevel: string;
  experience: string;
  overview: string;
  phases: RoadmapPhase[];
  certifications: string[];
}

// Specializations and Roles mapping
export const SpecializationRoles: Record<string, string[]> = {
  'HR': [
    'HR Recruiter',
    'Talent Acquisition Specialist',
    'HR Analyst',
    'HR Operations Coordinator',
    'HRBP (Business Partner)',
    'L&D Specialist',
    'Compensation & Benefits Analyst',
    'Payroll Specialist',
    'Employee Relations Manager'
  ],
  'Finance': [
    'Financial Analyst',
    'Investment Banking Analyst',
    'Portfolio Manager',
    'Risk Analyst',
    'Corporate Finance Executive',
    'Wealth Manager'
  ],
  'Marketing': [
    'Marketing Manager',
    'Digital Marketing Specialist',
    'Brand Manager',
    'Product Marketing Manager',
    'Market Research Analyst',
    'Sales Executive'
  ],
  'Business Analytics': [
    'Data Analyst',
    'Business Intelligence Analyst',
    'Analytics Consultant',
    'Data Scientist (Entry)',
    'Quantitative Analyst'
  ],
  'Operations & Supply Chain': [
    'Supply Chain Analyst',
    'Operations Manager',
    'Logistics Coordinator',
    'Procurement Specialist',
    'QA Specialist'
  ],
  'International Business': [
    'Global Trade Analyst',
    'International BD Manager',
    'Global Logistics Specialist',
    'Foreign Exchange Analyst'
  ],
  'General Management & Consulting': [
    'Management Consultant',
    'Product Manager',
    'Strategy Analyst',
    'Project Manager',
    'Operations Generalist'
  ]
};

// Seeding standard data templates
export function generateRoadmap(
  specialization: string,
  role: string,
  skillLevel: string,
  experience: string,
  education: string
): RoadmapResult {
  
  // Clean values
  const specKey = SpecializationRoles[specialization] ? specialization : 'HR';
  const roleKey = SpecializationRoles[specKey].includes(role) ? role : SpecializationRoles[specKey][0];
  
  // Dynamic overview builder
  const overview = `This personalized 30-60-90 day learning roadmap is designed for an aspiring ${roleKey} specializing in ${specKey}. Tailored for candidates with a ${education} background, an ${skillLevel} skill level, and ${experience} profile, this program focuses on building core competencies, mastering tools, completing hands-on mini-projects, and acquiring industry-recognized credentials to lock in job readiness.`;

  // Get template details depending on specialization
  const phases: RoadmapPhase[] = [];
  let certifications: string[] = [];

  if (specKey === 'HR') {
    certifications = ['SHRM-CP (Society for Human Resource Management)', 'PHR (Professional in Human Resources)', 'AIHR HR Metrics & Analytics Certificate'];
    phases.push(
      {
        title: 'Day 1 - 30: Core Principles & Operational Foundations',
        goal: `Master HR database management, core policy workflows, and essential administrative tools for ${roleKey}.`,
        weeks: [
          {
            week: 1,
            title: 'HR Regulations & Internal Compliance',
            tasks: [
              'Study regional labor codes, equal employment laws (EEO), and workspace safety regulations.',
              'Review sample corporate codes of conduct and employee handbook parameters.'
            ],
            tools: ['SHRM Portal', 'Slack / Teams HR integrations'],
            resources: ['SHRM compliance guides', 'Department of Labor resources']
          },
          {
            week: 2,
            title: 'Operational Workflows & Candidate Screening',
            tasks: [
              'Understand job requisition processes and design standardized interview scorecards.',
              'Draft compelling job descriptions customized for multiple target levels.'
            ],
            tools: ['LinkedIn Recruiter', 'ATS (BambooHR, Greenhouse)'],
            resources: ['Workable Job Description Library', 'Modern Recruiter Blog']
          },
          {
            week: 3,
            title: 'Employee Onboarding & Lifecycle Administration',
            tasks: [
              'Design a structured 5-day welcome program for newly onboarded team members.',
              'Review lifecycle events: probation reviews, internal transfers, and separation exit interviews.'
            ],
            tools: ['BambooHR', 'Microsoft SharePoint'],
            resources: ['Onboarding templates by AIHR', 'Workplace psychology guides']
          },
          {
            week: 4,
            title: 'Basic HR Databases & Excel Tracking',
            tasks: [
              'Build employee master lists tracking seniority, departments, and payroll flags.',
              'Apply logical operators and VLOOKUP formulas to identify data mismatches.'
            ],
            tools: ['Microsoft Excel (Pivot Tables)', 'Google Sheets'],
            resources: ['Excel for HR Professionals by Udemy', 'Chandoo HR Excel tutorials']
          }
        ],
        project: {
          title: 'Strategic Onboarding Portal Blueprint',
          description: 'Construct a comprehensive employee lifecycle flowchart and digital onboarding package detailing compliance items, training assets, and feedback feedback forms.'
        },
        outcome: 'Practical knowledge of HR compliance laws, candidate screening workflows, and basic employee master records.'
      },
      {
        title: 'Day 31 - 60: Strategic Integration & Applied Technologies',
        goal: 'Harness Human Resource Information Systems (HRIS), applicant tracking data, and active engagement policies.',
        weeks: [
          {
            week: 5,
            title: 'Applicant Tracking Systems (ATS) Mastery',
            tasks: [
              'Configure pipeline stages, automate email triggers, and set up interview schedules.',
              'Analyze candidate drop-off metrics across different hiring stages.'
            ],
            tools: ['Greenhouse ATS', 'Lever'],
            resources: ['ATS Implementation Case Studies', 'Greenhouse academy lessons']
          },
          {
            week: 6,
            title: 'HR Metrics & Analytics Reporting',
            tasks: [
              'Compute key operational metrics: Cost-Per-Hire, Time-to-Fill, and Turnover rates.',
              'Identify attrition patterns using correlation grids in spreadsheets.'
            ],
            tools: ['Greenhouse ATS', 'Tableau / PowerBI'],
            resources: ['HR Metrics that Matter by AIHR', 'Data-driven HR by Bernard Marr']
          },
          {
            week: 7,
            title: 'Performance Evaluation & Goal Setting (OKRs)',
            tasks: [
              'Draft specialized Key Performance Indicators (KPIs) for sales and product roles.',
              'Model 360-degree review surveys and self-evaluation templates.'
            ],
            tools: ['Lattice', '15Five'],
            resources: ['Measure What Matters by John Doerr', 'OKR templates by Lattice']
          },
          {
            week: 8,
            title: 'Employee Engagement & Wellness Policies',
            tasks: [
              'Build employee satisfaction (eNPS) forms and score feedback comments.',
              'Design quarterly wellness plans targeting remote workforce challenges.'
            ],
            tools: ['Typeform', 'Culture Amp'],
            resources: ['Gallup Q12 engagement survey methods', 'Wellness program case studies']
          }
        ],
        project: {
          title: 'Data-Driven Talent Pipeline Audit',
          description: 'Export and clean a mock recruitment dataset, build an interactive Excel dashboard tracing cost-per-hire and time-to-fill, and present a strategic optimization deck.'
        },
        outcome: 'Ability to configure and run ATS pipelines, compute core HR KPIs, and organize engagement metrics.'
      },
      {
        title: 'Day 61 - 90: Strategic HRBP, Compensation, & Job Readiness',
        goal: 'Develop organizational planning, strategic compensation grids, employee relations management, and clear placement credentials.',
        weeks: [
          {
            week: 9,
            title: 'Compensation, Benefits, & Payroll Principles',
            tasks: [
              'Model benchmark salary bands using percentile distributions.',
              'Understand basic deductions, health plan types, and stock option options.'
            ],
            tools: ['Payscale / Glassdoor Data', 'ADP / Workday Payroll'],
            resources: ['WorldatWork Compensation guides', 'Payroll processing basic videos']
          },
          {
            week: 10,
            title: 'Employee Relations & Conflict Mediation',
            tasks: [
              'Review workplace conflict case studies and draft formal grievance reports.',
              'Define correct steps for formal Performance Improvement Plans (PIPs).'
            ],
            tools: ['HR Case Management Software', 'DocuSign'],
            resources: ['Harvard Business Review on Workplace Conflict', 'Fair work investigation codes']
          },
          {
            week: 11,
            title: 'Strategic HRBP & Workforce Planning',
            tasks: [
              'Design succession planning matrices (9-Box grid) for leadership roles.',
              'Analyze talent gap plans comparing future growth expectations.'
            ],
            tools: ['Visio / Miro (Org charts)', 'Workday Planning'],
            resources: ['The HR Value Chain model', 'Strategic HRBP coursebooks']
          },
          {
            week: 12,
            title: 'Placement Preparation & Professional Portfolio',
            tasks: [
              'Format your professional resume showing ATS-optimized HR action verbs.',
              'Prepare structured answers for behavioral HR scenarios (STAR method).'
            ],
            tools: ['LinkedIn', 'Canva (Portfolio formats)'],
            resources: ['SHRM Interview prep questions', 'LinkedIn profile optimizations']
          }
        ],
        project: {
          title: '9-Box Leadership Succession Plan',
          description: 'Evaluate a mock department of 15 employees, place them on a 3x3 Performance-Potential Grid, and write customized retention or training strategies for each block.'
        },
        outcome: 'Ready to manage salary grading, resolve employee conflict logs, align business goals, and pass entry HR interviews.'
      }
    );
  } else if (specKey === 'Finance') {
    certifications = ['CFA Level 1 (Chartered Financial Analyst)', 'FMVA (Financial Modeling & Valuation Analyst)', 'FRM (Financial Risk Manager)'];
    phases.push(
      {
        title: 'Day 1 - 30: Financial Accounting & Spreadsheets Mastery',
        goal: `Construct three-statement models, analyze corporate sheets, and master advanced Excel tools for ${roleKey}.`,
        weeks: [
          {
            week: 1,
            title: 'Financial Statements Analysis',
            tasks: [
              'Deconstruct Balance Sheets, Income Statements, and Cash Flow Statements.',
              'Compute core financial ratios: Liquidity, Solvency, and Profitability.'
            ],
            tools: ['Excel', 'SEC EDGAR Database'],
            resources: ['Financial Statements Analysis by Subramanyam', 'Investopedia Finance fundamentals']
          },
          {
            week: 2,
            title: 'Advanced Financial Modeling Functions',
            tasks: [
              'Build complex lookup grids, data tables, and scenario managers.',
              'Implement dynamic INDEX-MATCH models, OFFSET, and array calculations.'
            ],
            tools: ['Microsoft Excel (Formulas)'],
            resources: ['Wall Street Prep Excel basics', 'BIWS (Breaking Into Wall Street) shortcuts']
          },
          {
            week: 3,
            title: 'Three-Statement Integration Model',
            tasks: [
              'Link income statements to balance sheets and build supporting schedules.',
              'Calculate working capital changes and resolve circular balance errors.'
            ],
            tools: ['Excel (Models)'],
            resources: ['Corporate Valuation modeling courses', 'Macabacus model guides']
          },
          {
            week: 4,
            title: 'Corporate Finance Basics',
            tasks: [
              'Understand Capital Budgeting decisions: NPV, IRR, and payback periods.',
              'Calculate Weighted Average Cost of Capital (WACC) using CAPM.'
            ],
            tools: ['Excel', 'Yahoo Finance API'],
            resources: ['Principles of Corporate Finance by Brealey & Myers']
          }
        ],
        project: {
          title: 'Integrated Three-Statement Forecast Model',
          description: 'Download the past 3 years of 10-K filings of a public firm, build an integrated 3-statement forecast model for the next 5 years, and perform sanity checks.'
        },
        outcome: 'Fluency in linking financial statements, analyzing performance ratios, and calculating cost of capital.'
      },
      {
        title: 'Day 31 - 60: Valuation Methods & Analytics',
        goal: 'Develop Discounted Cash Flow (DCF) models, relative valuation comps, and data analysis pipelines.',
        weeks: [
          {
            week: 5,
            title: 'Discounted Cash Flow (DCF) Valuation',
            tasks: [
              'Project Free Cash Flow to Firm (FCFF) and Free Cash Flow to Equity (FCFE).',
              'Calculate Terminal Value using Gordon Growth and Multiple Exit methods.'
            ],
            tools: ['Excel (Valuations)'],
            resources: ['Damodaran Online Corporate Finance Lectures', 'Wall Street Prep DCF guides']
          },
          {
            week: 6,
            title: 'Trading & Transaction Comparables',
            tasks: [
              'Screen peer groups by sector, geography, and scale ratios.',
              'Compute trading multiples: EV/EBITDA, P/E, Price-to-Sales.'
            ],
            tools: ['Bloomberg Terminal / CapIQ', 'Excel Comps'],
            resources: ['Investment Banking Valuation by Rosenbaum & Pearl']
          },
          {
            week: 7,
            title: 'Introduction to Financial Analytics & Tools',
            tasks: [
              'Extract financial datasets via API calls and database links.',
              'Create charts showing ratio comparisons across a competitor landscape.'
            ],
            tools: ['Tableau', 'PowerBI / SQL basics'],
            resources: ['Data Analytics for Finance by Coursera', 'Tableau Finance Dashboards']
          },
          {
            week: 8,
            title: 'Equity Research & Market Intelligence',
            tasks: [
              'Write professional research reports covering industry trends.',
              'Formulate investment thesis summaries with risk assessment grids.'
            ],
            tools: ['CapIQ', 'Morningstar / Refinitiv'],
            resources: ['Harriman House Guide to Equity Research', 'Sample Wall Street Research Reports']
          }
        ],
        project: {
          title: 'Relative & DCF Corporate Valuation Deck',
          description: 'Construct a full valuation model for a tech company utilizing both dynamic DCF and Transaction comps, displaying results in an interactive Valuation Football Field chart.'
        },
        outcome: 'Mastery over DCF valuation, multiples calculations, comparable transactions matrices, and equity analysis.'
      },
      {
        title: 'Day 61 - 90: Portfolio Management, Risk, & Interview Prep',
        goal: 'Understand portfolio theories, quantitative risk analysis, and lock in professional mock interview skills.',
        weeks: [
          {
            week: 9,
            title: 'Portfolio Optimization & asset pricing',
            tasks: [
              'Calculate portfolio expected returns, variances, and Sharpe ratios.',
              'Understand Capital Allocation Line (CAL) and efficient frontier concepts.'
            ],
            tools: ['Excel Solver', 'Python (numpy, pandas)'],
            resources: ['Modern Portfolio Theory by Elton & Gruber']
          },
          {
            week: 10,
            title: 'Financial Risk Management (FRM)',
            tasks: [
              'Calculate Value-at-Risk (VaR) using historical and parametric methods.',
              'Review basic derivative hedges: forwards, options, and currency swaps.'
            ],
            tools: ['Excel Solver', 'RiskMetrics data'],
            resources: ['FRM Handbook by Philippe Jorion']
          },
          {
            week: 11,
            title: 'M&A and LBO Foundations',
            tasks: [
              'Understand basic Merger model concepts: accretion/dilution analyses.',
              'Examine Leveraged Buyout (LBO) parameters and debt structures.'
            ],
            tools: ['M&A Excel templates'],
            resources: ['LBO modeling coursebooks', 'Mergers & Acquisitions by DePamphilis']
          },
          {
            week: 12,
            title: 'Quantitative Finance & Technical Mock Prep',
            tasks: [
              'Solve financial brain teasers and technical valuation questions.',
              'Practice Pitching a stock using competitive advantages and catalysts.'
            ],
            tools: ['LeetCode (SQL)', 'Mock interview sessions'],
            resources: ['Heard on The Street finance brainteasers', 'Wall Street Prep Interview prep guides']
          }
        ],
        project: {
          title: 'Optimal Multi-Asset Portfolio Model',
          description: 'Assemble 10 target equities, model historical covariances, use Excel Solver to trace the Efficient Frontier, and pitch the optimal asset allocation portfolio.'
        },
        outcome: 'Ready to write investment reports, calculate portfolio risk indices, construct merger sheets, and clear financial interviews.'
      }
    );
  } else if (specKey === 'Marketing') {
    certifications = ['Google Analytics Individual Qualification (GAIQ)', 'Hubspot Inbound Marketing Certification', 'Google Ads Search Certification'];
    phases.push(
      {
        title: 'Day 1 - 30: Marketing Fundamentals & Digital Ad Management',
        goal: `Master SEO principles, set up digital campaigns, and measure user acquisition funnels for ${roleKey}.`,
        weeks: [
          {
            week: 1,
            title: 'Marketing Principles & Branding Strategy',
            tasks: [
              'Analyze the 4Ps of marketing (Product, Price, Place, Promotion).',
              'Draft detailed buyer personas for B2B and B2C segments.'
            ],
            tools: ['Miro', 'Canva'],
            resources: ['Marketing Management by Kotler & Keller']
          },
          {
            week: 2,
            title: 'Search Engine Optimization (SEO)',
            tasks: [
              'Conduct keyword research and perform competitor organic reviews.',
              'Analyze page speeds, meta tags, and internal link trees.'
            ],
            tools: ['SEMrush', 'Ahrefs / Google Keyword Planner'],
            resources: ['Moz Beginner Guide to SEO', 'Ahrefs academy basics']
          },
          {
            week: 3,
            title: 'Search Engine Marketing (SEM & Google Ads)',
            tasks: [
              'Build Google Ads search campaigns targeting conversion intent.',
              'Model bidding scenarios and write responsive search copy options.'
            ],
            tools: ['Google Ads', 'Google Ads Editor'],
            resources: ['Google Skillshop Search Ads courses']
          },
          {
            week: 4,
            title: 'Social Media Advertising & Retargeting',
            tasks: [
              'Build Meta Ads campaigns targeting specific interest sets.',
              'Set up custom tracking pixels and retargeting workflows.'
            ],
            tools: ['Meta Ads Manager', 'LinkedIn Campaign Manager'],
            resources: ['Blueprint Meta certifications training guides']
          }
        ],
        project: {
          title: 'Omnichannel Launch Campaign Plan',
          description: 'Define buyer personas, select channels, draft mock ad creatives, and plan a $10,000 monthly ad spend budget tracking CPC and expected conversion conversions.'
        },
        outcome: 'Skill in search and social ad configuration, persona construction, and search engine optimization audits.'
      },
      {
        title: 'Day 31 - 60: Content, Automation, & Analytics Pipelines',
        goal: 'Set up marketing automation triggers, analyze user funnels, and compile digital reports.',
        weeks: [
          {
            week: 5,
            title: 'Web Analytics & Tracking (GA4)',
            tasks: [
              'Set up custom tracking events and track goal conversions in GA4.',
              'Analyze web referral traffic, bounce rate, and session behaviors.'
            ],
            tools: ['Google Analytics (GA4)', 'Google Tag Manager'],
            resources: ['Google Analytics courses', 'Analytics Academy training']
          },
          {
            week: 6,
            title: 'Email Marketing & Automation',
            tasks: [
              'Design an automated 4-step welcome email drip sequence.',
              'Create segmentation filters based on user engagement scoring.'
            ],
            tools: ['Mailchimp', 'Klaviyo / HubSpot'],
            resources: ['HubSpot Academy Email Marketing Certification courses']
          },
          {
            week: 7,
            title: 'A/B Testing & Conversion Optimization',
            tasks: [
              'Formulate test hypotheses comparing page buttons or text copies.',
              'Determine statistical significance using standard online calculators.'
            ],
            tools: ['Hotjar', 'Optimizely / Google Optimize'],
            resources: ['CXL Conversion Optimization guides']
          },
          {
            week: 8,
            title: 'Marketing Dashboards & Reporting',
            tasks: [
              'Connect analytics streams and build interactive client reports.',
              'Track KPIs: Cost-per-Acquisition (CPA), Customer Lifetime Value (CLV), and ROAS.'
            ],
            tools: ['Looker Studio', 'Microsoft Excel (Advanced)'],
            resources: ['Looker Studio Dashboard Guides', 'Measure What Matters by HBR']
          }
        ],
        project: {
          title: 'Performance Marketing Analytics Portal',
          description: 'Build a comprehensive Looker Studio dashboard aggregating web traffic, email CTRs, and digital ad spends, presenting optimization recommendations.'
        },
        outcome: 'Ability to read Google Analytics, design email auto-responders, compute CPA/ROAS, and design dashboard metrics.'
      },
      {
        title: 'Day 61 - 90: Brand Strategy, Product Marketing, & Career Prep',
        goal: 'Conduct product market research, manage launches, and build marketing interview assets.',
        weeks: [
          {
            week: 9,
            title: 'Brand Positioning & Market Research',
            tasks: [
              'Conduct brand equity analysis and construct perceptual maps.',
              'Formulate survey questions to evaluate customer satisfaction.'
            ],
            tools: ['Qualtrics', 'Typeform / SurveyMonkey'],
            resources: ['Strategic Brand Management by Kevin Keller']
          },
          {
            week: 10,
            title: 'Product Marketing & Go-To-Market (GTM)',
            tasks: [
              'Map customer journeys showing critical friction blocks.',
              'Draft product positioning statements and feature value cards.'
            ],
            tools: ['Figma', 'Miro (Journey mapping)'],
            resources: ['Product Marketing Alliance (PMA) GTM guides']
          },
          {
            week: 11,
            title: 'Growth Hacking & Viral Strategies',
            tasks: [
              'Analyze referral programs, loops, and hooks built by startups.',
              'Model viral coefficient metrics and customer onboarding flows.'
            ],
            tools: ['Mixpanel', 'Amplitude'],
            resources: ['Hacking Growth by Sean Ellis', 'Hooked by Nir Eyal']
          },
          {
            week: 12,
            title: 'Interview Case Studies & Placement Prep',
            tasks: [
              'Structure case studies solving real-world brand drop problems.',
              'Develop your marketing campaign portfolio showcasing metrics.'
            ],
            tools: ['Google Slides / Canva', 'Mock Interview boards'],
            resources: ['Case In Point (Marketing cases)', 'Star Interview Method for Marketing']
          }
        ],
        project: {
          title: 'GTM Strategy Portfolio Presentation',
          description: 'Create a complete Go-To-Market strategy deck for a new app launch, outlining pricing, messaging, channel plan, ad budget, and expected KPI results.'
        },
        outcome: 'Ready to write brand guidelines, pitch product GTM models, launch A/B testing plans, and pass marketing case rounds.'
      }
    );
  } else if (specKey === 'Business Analytics') {
    certifications = ['CAP (Certified Analytics Professional)', 'Google Data Analytics Certificate', 'Tableau Desktop Certified Associate'];
    phases.push(
      {
        title: 'Day 1 - 30: SQL Databases & Data Visualization basics',
        goal: `Master data extraction queries, model logical relationships, and create dashboards for ${roleKey}.`,
        weeks: [
          {
            week: 1,
            title: 'Relational Database Queries & SQL basics',
            tasks: [
              'Understand databases, tables, keys, and schemas.',
              'Write basic SELECT queries using filters, ordering, and limits.'
            ],
            tools: ['PostgreSQL / MySQL', 'DBeaver'],
            resources: ['SQL for Data Analysis by Jenny Reeves', 'W3Schools SQL Tutorial']
          },
          {
            week: 2,
            title: 'Advanced SQL Join & Aggregation Models',
            tasks: [
              'Combine tables using INNER, LEFT, RIGHT, and FULL OUTER JOINs.',
              'Write summary queries using GROUP BY, HAVING, and window functions.'
            ],
            tools: ['PostgreSQL', 'SQLPad'],
            resources: ['SQLZoo Advanced exercises', 'LeetCode SQL practice boards']
          },
          {
            week: 3,
            title: 'Data Visualization & Design (Tableau)',
            tasks: [
              'Connect data files and configure dimensions and measures.',
              'Design standard scatter plots, bar charts, maps, and trend lines.'
            ],
            tools: ['Tableau Desktop / Public'],
            resources: ['Tableau Training videos', 'Storytelling with Data by Cole Knaflic']
          },
          {
            week: 4,
            title: 'Interactive Tableau Dashboards',
            tasks: [
              'Create dashboard action filters, parameters, and calculated fields.',
              'Design responsive KPI summary grids tracking weekly goals.'
            ],
            tools: ['Tableau'],
            resources: ['Flerlage Twins Tableau tutorials', 'Workout Wednesday Tableau practices']
          }
        ],
        project: {
          title: 'Interactive Sales & Retention Dashboard',
          description: 'Query sales databases using advanced JOINs, export clean CSV reports, load them into Tableau, and design an interactive sales funnel dashboard.'
        },
        outcome: 'Capability in database querying, advanced joins, calculated fields, and dashboard design principles.'
      },
      {
        title: 'Day 31 - 60: Python Programming & Exploratory Analysis',
        goal: 'Write data pipelines in Python, clean datasets, and run exploratory statistics.',
        weeks: [
          {
            week: 5,
            title: 'Python for Analytics Foundations',
            tasks: [
              'Understand basic variables, conditions, loops, and functions.',
              'Set up Jupyter environments and practice basic scripting.'
            ],
            tools: ['Python 3', 'Jupyter Notebook / VS Code'],
            resources: ['Automate the Boring Stuff with Python by Al Sweigart']
          },
          {
            week: 6,
            title: 'Data Wrangling with Pandas',
            tasks: [
              'Load CSV, Excel, and JSON files into Pandas DataFrames.',
              'Filter rows, slice columns, clean null values, and merge datasets.'
            ],
            tools: ['Python (pandas)'],
            resources: ['Python for Data Analysis by Wes McKinney']
          },
          {
            week: 7,
            title: 'Exploratory Data Analysis (EDA)',
            tasks: [
              'Calculate statistics: mean, median, correlation, and variance.',
              'Create histograms and boxplots to review outliers and distributions.'
            ],
            tools: ['Python (matplotlib, seaborn)'],
            resources: ['Exploratory Data Analysis by Johns Hopkins (Coursera)']
          },
          {
            week: 8,
            title: 'Introduction to Business Intelligence Tools',
            tasks: [
              'Build equivalent dashboard pipelines using PowerBI models.',
              'Write basic DAX expressions to calculate metrics.'
            ],
            tools: ['Microsoft PowerBI', 'DAX Studio'],
            resources: ['PowerBI Guided Learning by Microsoft', 'SQLBI DAX basics']
          }
        ],
        project: {
          title: 'E-Commerce Exploratory Analysis Notebook',
          description: 'Write a python script to clean a raw e-commerce transaction file, compute user acquisition cohort grids, and plot sales correlation coefficients.'
        },
        outcome: 'Fluency in using Python and Pandas for data munging, plotting statistical charts, and building DAX reports.'
      },
      {
        title: 'Day 61 - 90: Statistical Models, Machine Learning, & Interview Prep',
        goal: 'Build linear regressions, understand basic clustering, and practice technical case reviews.',
        weeks: [
          {
            week: 9,
            title: 'Statistical Modeling & Regression Analysis',
            tasks: [
              'Fit Linear and Logistic Regression models using statsmodels.',
              'Interpret R-squared, p-values, and model coefficients.'
            ],
            tools: ['Python (scikit-learn, statsmodels)'],
            resources: ['An Introduction to Statistical Learning by Gareth James']
          },
          {
            week: 10,
            title: 'Predictive Analytics & Clustering',
            tasks: [
              'Run K-means clustering to segment customer profiles.',
              'Understand Decision Tree classification models and score predictions.'
            ],
            tools: ['Python (scikit-learn)'],
            resources: ['Applied Predictive Modeling by Kuhn & Johnson']
          },
          {
            week: 11,
            title: 'A/B Testing & Experimentation Strategy',
            tasks: [
              'Define null and alternative hypotheses for business metrics.',
              'Determine sample size requirements and perform two-sample t-tests.'
            ],
            tools: ['Python (scipy.stats)'],
            resources: ['Trustworthy Online Controlled Experiments by Kohavi']
          },
          {
            week: 12,
            title: 'Portfolio Hosting & Technical Interviews',
            tasks: [
              'Host Jupyter scripts on GitHub and showcase in your resume.',
              'Practice SQL whiteboard coding and analytics problem solving.'
            ],
            tools: ['GitHub', 'Mock Interview panels'],
            resources: ['Ace the Data Science Interview by Nick Singh']
          }
        ],
        project: {
          title: 'Customer Segmentation & Pricing Strategy model',
          description: 'Analyze customer purchase parameters, perform K-means clustering to find 4 distinct buyer profiles, fit pricing elasticity regressions, and present operational recommendations.'
        },
        outcome: 'Ready to write database extraction scripts, build regressions, model A/B testing grids, and pass data Analyst interviews.'
      }
    );
  } else {
    // Operations / Supply Chain, International Business, Consulting
    certifications = ['CAPM (Certified Associate in Project Management)', 'PMP (Project Management Professional)', 'Six Sigma Green Belt Certification'];
    phases.push(
      {
        title: 'Day 1 - 30: Operational Metrics & Supply Chain Frameworks',
        goal: `Master logistics analysis, process mapping, and project scheduling for ${roleKey}.`,
        weeks: [
          {
            week: 1,
            title: 'Operations & Process Mapping Strategy',
            tasks: [
              'Map organizational workflows showing bottlenecks and delays.',
              'Apply Lean methodology principles to cut processing wait times.'
            ],
            tools: ['Miro', 'Microsoft Visio'],
            resources: ['Operations Management by Krajewski & Malhotra']
          },
          {
            week: 2,
            title: 'Project Management & Scheduling',
            tasks: [
              'Construct Gantt charts detailing milestones and resource loads.',
              'Identify project critical paths using dependency linkages.'
            ],
            tools: ['Jira', 'Trello / MS Project'],
            resources: ['PMBOK Guide (Project Management Institute)']
          },
          {
            week: 3,
            title: 'Supply Chain & Inventory Management',
            tasks: [
              'Model Economic Order Quantity (EOQ) and safety stock bands.',
              'Evaluate ABC inventory classification groupings.'
            ],
            tools: ['Excel (Inventory models)'],
            resources: ['Supply Chain Management by Sunil Chopra']
          },
          {
            week: 4,
            title: 'Quality Management & Six Sigma Basics',
            tasks: [
              'Study DMAIC phases (Define, Measure, Analyze, Improve, Control).',
              'Calculate process capability indices (Cp, Cpk) from production logs.'
            ],
            tools: ['Minitab', 'Excel'],
            resources: ['Six Sigma Handbook by Pyzdek']
          }
        ],
        project: {
          title: 'Warehouse Operations Improvement Audit',
          description: 'Map a mock warehouse receiving workflow, identify bottleneck steps, compute optimal EOQ values for 5 parts, and present a mitigation deck.'
        },
        outcome: 'Skill in mapping workflows, project planning, inventory modeling, and process control analytics.'
      },
      {
        title: 'Day 31 - 60: Advanced Tools, Logistics, & International Flow',
        goal: 'Optimize route scheduling, analyze international trade tariffs, and build operations analytics dashboards.',
        weeks: [
          {
            week: 5,
            title: 'Logistics, Routing, & Freight Optimization',
            tasks: [
              'Solve transportation allocation problems using linear programming.',
              'Compare air, ocean, and road carrier cost-transit tradeoffs.'
            ],
            tools: ['Excel Solver', 'Logistics portals'],
            resources: ['Introduction to Logistics Systems Planning by Ghiani']
          },
          {
            week: 6,
            title: 'International Business & Trade Compliance',
            tasks: [
              'Review Incoterms rules governing buyer-seller responsibilities.',
              'Analyze customs procedures, duty codes, and tariff impacts.'
            ],
            tools: ['Global trade databases', 'Excel'],
            resources: ['International Business by Charles Hill']
          },
          {
            week: 7,
            title: 'Procurement & Strategic Sourcing',
            tasks: [
              'Draft Request for Proposals (RFPs) and vendor scoring metrics.',
              'Model total cost of ownership (TCO) comparing suppliers.'
            ],
            tools: ['SAP Ariba basics', 'Excel Sourcing'],
            resources: ['Purchasing and Supply Chain Management by Monczka']
          },
          {
            week: 8,
            title: 'Operations Analytics & Dashboards',
            tasks: [
              'Build dashboards tracking warehouse KPIs: order picking times, inventory accuracy.',
              'Write simple queries to filter transactional shipment history.'
            ],
            tools: ['PowerBI', 'SQL basics'],
            resources: ['Supply Chain Analytics by Coursera']
          }
        ],
        project: {
          title: 'Global Sourcing & Supplier Valuation Model',
          description: 'Develop a supplier rating framework, model shipping costs and customs duties for 3 global suppliers, and calculate the optimal sourcing decision.'
        },
        outcome: 'Ability to solve transportation models, evaluate vendor bids, write RFP sheets, and trace shipment metrics.'
      },
      {
        title: 'Day 61 - 90: Management Consulting, Strategy, & Case Interview Prep',
        goal: 'Deconstruct corporate strategy cases, map process controls, and clear placement case rounds.',
        weeks: [
          {
            week: 9,
            title: 'Strategic Management Consulting Frameworks',
            tasks: [
              'Apply MECE (Mutually Exclusive, Collectively Exhaustive) principles to case trees.',
              'Deconstruct business issues: market entry, profitability drops.'
            ],
            tools: ['Miro', 'MindManager'],
            resources: ['Case in Point by Marc Cosentino']
          },
          {
            week: 10,
            title: 'Product Management & Agile Operations',
            tasks: [
              'Draft product requirements documents (PRDs) detailing user stories.',
              'Manage sprint boards, backlog grooming, and release versions.'
            ],
            tools: ['Jira / Confluence', 'Figma basics'],
            resources: ['Inspired by Marty Cagan', 'Agile Product Management by Roman Pichler']
          },
          {
            week: 11,
            title: 'Enterprise Resource Planning (ERP) basics',
            tasks: [
              'Understand standard purchase-to-pay and order-to-cash modules.',
              'Review mock material requirements planning (MRP) database cycles.'
            ],
            tools: ['SAP S/4HANA / Oracle NetSuite basics'],
            resources: ['ERP Systems basics by Mary Sumner']
          },
          {
            week: 12,
            title: 'Consulting Case Studies & Interview Readiness',
            tasks: [
              'Solve operational market sizing and optimization business cases.',
              'Prepare structured experience stories demonstrating leadership.'
            ],
            tools: ['Canva', 'Mock Case sessions'],
            resources: ['Case Interview Secrets by Victor Cheng']
          }
        ],
        project: {
          title: 'Management Consulting Strategic Solution Pitch',
          description: 'Solve a corporate case study regarding a shipping client experiencing a 15% revenue drop, build issue trees, size the market, and pitch a solution.'
        },
        outcome: 'Ready to write PRD specifications, map Agile workflows, draft consulting solution trees, and pass strategic interviews.'
      }
    );
  }

  return {
    role: roleKey,
    specialization: specKey,
    education,
    skillLevel,
    experience,
    overview,
    phases,
    certifications
  };
}
