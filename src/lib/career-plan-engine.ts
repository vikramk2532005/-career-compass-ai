// 30-Day Personalized Career Plan Generator

export interface DayActivity {
  day: number;
  week: number;
  title: string;
  activity: string;
  type: 'Learning' | 'Practice' | 'Project' | 'Assessment' | 'Networking' | 'Resume';
}

export interface CareerPlan {
  career: string;
  days: DayActivity[];
  weeklyGoals: string[];
  finalGoal: string;
}

// Career-specific activity pools
const careerActivities: Record<string, DayActivity[]> = {
  'HR Recruiter': [
    { day: 1, week: 1, title: 'Review Evaluation', activity: 'Review your Career Compass evaluation results. Identify top 3 skill gaps to address this month.', type: 'Assessment' },
    { day: 2, week: 1, title: 'Resume Optimization', activity: 'Update your resume with HR-specific action verbs. Optimize for ATS (Applicant Tracking Systems).', type: 'Resume' },
    { day: 3, week: 1, title: 'LinkedIn Profile', activity: 'Optimize your LinkedIn profile for HR roles. Add relevant skills, certifications, and a professional summary.', type: 'Networking' },
    { day: 4, week: 1, title: 'Job Description Study', activity: 'Analyze 10 HR Recruiter job postings. Note recurring requirements and create a skills checklist.', type: 'Learning' },
    { day: 5, week: 1, title: 'ATS Fundamentals', activity: 'Learn how Applicant Tracking Systems work. Practice using Greenhouse or Workable free trials.', type: 'Learning' },
    { day: 6, week: 1, title: 'Interview Techniques', activity: 'Study STAR method for behavioral interviews. Practice 5 common HR interview questions.', type: 'Practice' },
    { day: 7, week: 1, title: 'Week 1 Assessment', activity: 'Self-assess week 1 progress. Complete a LinkedIn Learning HR fundamentals quiz.', type: 'Assessment' },
    { day: 8, week: 2, title: 'Boolean Search', activity: 'Learn Boolean search strings for candidate sourcing. Practice: (Java OR Python) AND developer AND "5 years".', type: 'Learning' },
    { day: 9, week: 2, title: 'Candidate Sourcing', activity: 'Practice sourcing 10 mock candidates using LinkedIn. Document your search strategy.', type: 'Practice' },
    { day: 10, week: 2, title: 'Resume Screening', activity: 'Screen 15 sample resumes for a Software Engineer role. Rank them using a scoring rubric.', type: 'Practice' },
    { day: 11, week: 2, title: 'Interview Scheduling', activity: 'Learn interview scheduling best practices. Create a candidate communication template.', type: 'Learning' },
    { day: 12, week: 2, title: 'HR Metrics', activity: 'Study core recruitment KPIs: Time-to-Fill, Cost-per-Hire, Offer Acceptance Rate.', type: 'Learning' },
    { day: 13, week: 2, title: 'Mock Phone Screen', activity: 'Conduct a 15-minute mock phone screening with a friend. Record and review your delivery.', type: 'Practice' },
    { day: 14, week: 2, title: 'Week 2 Assessment', activity: 'Calculate recruitment metrics using sample data. Test your sourcing skills with a timed exercise.', type: 'Assessment' },
    { day: 15, week: 3, title: 'Job Description Writing', activity: 'Write 3 compelling job descriptions for different roles (Junior, Mid, Senior levels).', type: 'Project' },
    { day: 16, week: 3, title: 'Employer Branding', activity: 'Research employer branding strategies. Create a 5-slide employer brand presentation for a mock company.', type: 'Project' },
    { day: 17, week: 3, title: 'Diversity Hiring', activity: 'Study diversity and inclusion best practices in recruitment. Identify unconscious bias in 5 sample job posts.', type: 'Learning' },
    { day: 18, week: 3, title: 'Offer Management', activity: 'Learn offer letter drafting, salary negotiation scripts, and offer decline management.', type: 'Learning' },
    { day: 19, week: 3, title: 'LinkedIn Sourcing Sprint', activity: '2-hour focused sprint: Source 20 passive candidates for a Finance Analyst role using LinkedIn.', type: 'Practice' },
    { day: 20, week: 3, title: 'HR Tech Tools', activity: 'Explore HireVue, Pymetrics, and other AI recruitment tools. Write a 1-page tool evaluation.', type: 'Learning' },
    { day: 21, week: 3, title: 'Week 3 Assessment', activity: 'Complete a recruitment process simulation end-to-end: post job → source → screen → schedule.', type: 'Assessment' },
    { day: 22, week: 4, title: 'Mock Interview #1', activity: 'Conduct a full 30-minute mock interview for an HR Recruiter role. Get feedback from a peer.', type: 'Practice' },
    { day: 23, week: 4, title: 'Recruitment Project', activity: 'Build a complete recruitment pipeline for 3 roles: create JDs, source candidates, build tracker.', type: 'Project' },
    { day: 24, week: 4, title: 'HR Certifications', activity: 'Register for SHRM-CP or PHR certification prep. Complete Chapter 1 of the study guide.', type: 'Learning' },
    { day: 25, week: 4, title: 'Networking', activity: 'Connect with 10 HR professionals on LinkedIn. Send personalized connection requests.', type: 'Networking' },
    { day: 26, week: 4, title: 'Portfolio Building', activity: 'Compile your best work: JDs, sourcing strategies, screening rubric, metrics report into a portfolio.', type: 'Project' },
    { day: 27, week: 4, title: 'Mock Interview #2', activity: 'Final mock interview with competency-based questions. Focus on metrics and past achievements.', type: 'Practice' },
    { day: 28, week: 4, title: 'Apply to 5 Roles', activity: 'Apply to 5 real HR Recruiter positions. Customize each cover letter.', type: 'Networking' },
    { day: 29, week: 4, title: 'Follow-Up Strategy', activity: 'Learn professional follow-up etiquette. Draft follow-up email templates for applications.', type: 'Learning' },
    { day: 30, week: 4, title: 'Month Review', activity: 'Final review: Compare Day 1 skills vs today. Set 30 new goals for the next month.', type: 'Assessment' }
  ],
  'Financial Analyst': [
    { day: 1, week: 1, title: 'Review Evaluation', activity: 'Analyze your Career Compass scores. Identify financial knowledge gaps to prioritize.', type: 'Assessment' },
    { day: 2, week: 1, title: 'Financial Statements', activity: 'Study Income Statement, Balance Sheet, Cash Flow Statement using Apple\'s latest 10-K filing.', type: 'Learning' },
    { day: 3, week: 1, title: 'Excel Fundamentals', activity: 'Practice VLOOKUP, HLOOKUP, INDEX-MATCH, SUMIF, PIVOT TABLES for financial modeling.', type: 'Practice' },
    { day: 4, week: 1, title: 'Ratio Analysis', activity: 'Calculate 10 key financial ratios: Liquidity, Solvency, Profitability for 2 companies.', type: 'Practice' },
    { day: 5, week: 1, title: 'Financial Markets', activity: 'Study equity markets, bond markets, derivatives basics. Read Investopedia fundamentals.', type: 'Learning' },
    { day: 6, week: 1, title: 'Resume & LinkedIn', activity: 'Update resume with finance keywords. Highlight analytical, Excel, and quantitative skills.', type: 'Resume' },
    { day: 7, week: 1, title: 'Week 1 Assessment', activity: 'Complete a financial ratios quiz. Build a mini income statement model in Excel.', type: 'Assessment' },
    { day: 8, week: 2, title: 'DCF Modeling', activity: 'Build a Discounted Cash Flow model for a company using historical data and assumptions.', type: 'Project' },
    { day: 9, week: 2, title: 'Valuation Methods', activity: 'Study P/E ratio, EV/EBITDA, Price-to-Book valuation methods. Compare 3 companies.', type: 'Learning' },
    { day: 10, week: 2, title: 'Excel Modeling', activity: 'Build a 3-Statement financial model in Excel from scratch using real company data.', type: 'Project' },
    { day: 11, week: 2, title: 'Industry Research', activity: 'Write a 2-page industry analysis report for a sector of your choice (Banking, FMCG, IT).', type: 'Project' },
    { day: 12, week: 2, title: 'Bloomberg/Capital IQ', activity: 'Explore Bloomberg or CapIQ free demos. Practice pulling financial data and screening.', type: 'Learning' },
    { day: 13, week: 2, title: 'CFA Level 1 Prep', activity: 'Begin CFA Level 1 study: Ethics, Quantitative Methods (2 hours study session).', type: 'Learning' },
    { day: 14, week: 2, title: 'Week 2 Assessment', activity: 'Complete a mock DCF valuation exercise. Present findings as a 1-page investment note.', type: 'Assessment' },
    { day: 15, week: 3, title: 'Aptitude Improvement', activity: 'Practice 20 quantitative aptitude questions focused on ratios, percentages, and profit/loss.', type: 'Practice' },
    { day: 16, week: 3, title: 'Investment Case Study', activity: 'Analyze a real investment case: Should you buy Stock X? Present a 3-slide recommendation.', type: 'Project' },
    { day: 17, week: 3, title: 'Risk Analysis', activity: 'Study credit risk, market risk, and operational risk concepts. Complete FRM prep Chapter 1.', type: 'Learning' },
    { day: 18, week: 3, title: 'Networking Sprint', activity: 'Connect with 10 finance professionals on LinkedIn. Engage with 5 finance articles.', type: 'Networking' },
    { day: 19, week: 3, title: 'Financial Case Study', activity: 'Solve a Harvard Business Case Study on corporate finance. Write a 1-page executive summary.', type: 'Project' },
    { day: 20, week: 3, title: 'PowerPoint Skills', activity: 'Create a professional financial presentation deck with charts, tables, and key takeaways.', type: 'Practice' },
    { day: 21, week: 3, title: 'Week 3 Assessment', activity: 'Complete a full company valuation: DCF + Comparables + Recommendation.', type: 'Assessment' },
    { day: 22, week: 4, title: 'Mock Interview #1', activity: 'Practice 10 technical finance interview questions: valuation, accounting, brainteasers.', type: 'Practice' },
    { day: 23, week: 4, title: 'Portfolio Project', activity: 'Build a complete financial analysis portfolio: 2 company reports, 1 DCF model, 1 sector report.', type: 'Project' },
    { day: 24, week: 4, title: 'SQL for Finance', activity: 'Learn basic SQL queries to extract financial data. Practice on mock database.', type: 'Learning' },
    { day: 25, week: 4, title: 'Apply to Roles', activity: 'Apply to 5 Financial Analyst positions. Tailor each resume with specific company keywords.', type: 'Networking' },
    { day: 26, week: 4, title: 'Technical Practice', activity: 'Solve 30 quantitative and logical reasoning problems to sharpen analytical speed.', type: 'Practice' },
    { day: 27, week: 4, title: 'Mock Interview #2', activity: 'Simulate a full finance interview: technical + behavioral rounds. Get feedback.', type: 'Practice' },
    { day: 28, week: 4, title: 'Excel Dashboard', activity: 'Create an automated financial dashboard with charts, formulas, and scenario analysis.', type: 'Project' },
    { day: 29, week: 4, title: 'Industry Connections', activity: 'Attend a virtual finance webinar or CFA society event. Network with 3 professionals.', type: 'Networking' },
    { day: 30, week: 4, title: 'Month Review', activity: 'Assess your 30-day progress. Update your finance portfolio. Set next 30-day goals.', type: 'Assessment' }
  ],
  'Data Analyst': [
    { day: 1, week: 1, title: 'Review Evaluation', activity: 'Review Career Compass results. Map your current skills against Data Analyst job requirements.', type: 'Assessment' },
    { day: 2, week: 1, title: 'Excel Mastery', activity: 'Practice VLOOKUP, Pivot Tables, Data Validation, and Conditional Formatting with real datasets.', type: 'Practice' },
    { day: 3, week: 1, title: 'SQL Foundations', activity: 'Write SELECT, WHERE, GROUP BY, HAVING, and JOIN queries on a mock sales database.', type: 'Learning' },
    { day: 4, week: 1, title: 'Statistics Basics', activity: 'Study mean, median, mode, standard deviation, correlation, and probability basics.', type: 'Learning' },
    { day: 5, week: 1, title: 'Python Intro', activity: 'Install Python and Jupyter Notebook. Complete Python basics: variables, loops, functions.', type: 'Learning' },
    { day: 6, week: 1, title: 'Resume & Portfolio', activity: 'Set up GitHub account. Create a data analyst resume emphasizing SQL, Excel, Python skills.', type: 'Resume' },
    { day: 7, week: 1, title: 'Week 1 Assessment', activity: 'Complete a SQL challenge on LeetCode (Easy). Create a pivot table report from a dataset.', type: 'Assessment' },
    { day: 8, week: 2, title: 'Pandas & NumPy', activity: 'Load, clean, and transform a Kaggle dataset using Pandas. Handle missing values and outliers.', type: 'Practice' },
    { day: 9, week: 2, title: 'Data Visualization', activity: 'Create charts using Matplotlib and Seaborn: bar, line, scatter, heatmap, histogram.', type: 'Practice' },
    { day: 10, week: 2, title: 'Tableau Basics', activity: 'Connect Tableau to a dataset. Build 3 interactive dashboards: Sales, HR, Financial.', type: 'Project' },
    { day: 11, week: 2, title: 'SQL Advanced', activity: 'Practice subqueries, CTEs, window functions (ROW_NUMBER, RANK, LAG, LEAD).', type: 'Practice' },
    { day: 12, week: 2, title: 'Data Cleaning', activity: 'Clean a messy real-world dataset: remove duplicates, fix formats, handle nulls, standardize values.', type: 'Project' },
    { day: 13, week: 2, title: 'Business Understanding', activity: 'Study how to translate business questions into data questions. Read 3 case studies.', type: 'Learning' },
    { day: 14, week: 2, title: 'Week 2 Assessment', activity: 'Complete a Tableau dashboard project. Solve 5 medium SQL problems on HackerRank.', type: 'Assessment' },
    { day: 15, week: 3, title: 'Power BI', activity: 'Build a Power BI report with slicers, cards, bar charts, and DAX calculated columns.', type: 'Project' },
    { day: 16, week: 3, title: 'EDA Project', activity: 'Perform Exploratory Data Analysis on a Kaggle dataset. Publish insights on GitHub.', type: 'Project' },
    { day: 17, week: 3, title: 'ML Introduction', activity: 'Build a Linear Regression model in Python using scikit-learn. Predict house prices.', type: 'Learning' },
    { day: 18, week: 3, title: 'A/B Testing', activity: 'Learn A/B testing methodology. Design an experiment for an e-commerce click-through rate.', type: 'Learning' },
    { day: 19, week: 3, title: 'Aptitude Practice', activity: 'Solve 25 data interpretation and logical reasoning problems to improve analytical speed.', type: 'Practice' },
    { day: 20, week: 3, title: 'Storytelling with Data', activity: 'Create a presentation telling a data story: problem → data → insight → recommendation.', type: 'Project' },
    { day: 21, week: 3, title: 'Week 3 Assessment', activity: 'Complete an end-to-end analytics project: collect data → clean → analyze → visualize → present.', type: 'Assessment' },
    { day: 22, week: 4, title: 'Mock Interview #1', activity: 'Practice 10 SQL interview questions. Solve 5 case study problems out loud.', type: 'Practice' },
    { day: 23, week: 4, title: 'Portfolio Publish', activity: 'Upload 3 projects to GitHub: EDA, SQL analysis, Tableau dashboard. Write clear README files.', type: 'Project' },
    { day: 24, week: 4, title: 'Networking', activity: 'Connect with 10 data professionals on LinkedIn. Follow data science companies and communities.', type: 'Networking' },
    { day: 25, week: 4, title: 'Apply to Roles', activity: 'Apply to 5 Data Analyst positions. Customize resume keywords for each job description.', type: 'Networking' },
    { day: 26, week: 4, title: 'Google Certificate', activity: 'Enroll in Google Data Analytics Professional Certificate on Coursera. Complete Week 1.', type: 'Learning' },
    { day: 27, week: 4, title: 'Mock Interview #2', activity: 'Full mock interview: SQL round + case study + behavioral. Record and review.', type: 'Practice' },
    { day: 28, week: 4, title: 'Dashboard Sprint', activity: 'Build a comprehensive business intelligence dashboard combining SQL + Power BI.', type: 'Project' },
    { day: 29, week: 4, title: 'Industry Reading', activity: 'Read 3 analytics case studies from Google, Netflix, or Amazon. Note key techniques used.', type: 'Learning' },
    { day: 30, week: 4, title: 'Month Review', activity: 'Final assessment: test your SQL, Python, and Tableau skills. Plan next 30 days.', type: 'Assessment' }
  ]
};

// Generic plan generator for careers not in specific pool
function generateGenericPlan(career: string, weakSkills: string[], strongSkills: string[]): DayActivity[] {
  const activities: DayActivity[] = [
    { day: 1, week: 1, title: 'Review Evaluation', activity: `Analyze your Career Compass results for ${career}. List top 5 skills to develop.`, type: 'Assessment' },
    { day: 2, week: 1, title: 'Skill Gap Analysis', activity: `Research 10 ${career} job postings. Map your current skills against requirements.`, type: 'Learning' },
    { day: 3, week: 1, title: `${weakSkills[0] || 'Core Skill'} Practice`, activity: `Spend 2 hours improving your weakest skill: ${weakSkills[0] || 'core competency'}. Find online resources.`, type: 'Practice' },
    { day: 4, week: 1, title: 'Aptitude Development', activity: 'Practice 20 quantitative and logical reasoning problems to sharpen analytical thinking.', type: 'Practice' },
    { day: 5, week: 1, title: 'Communication Skills', activity: 'Practice professional written communication. Write 3 business emails for different scenarios.', type: 'Practice' },
    { day: 6, week: 1, title: 'Resume & LinkedIn', activity: `Optimize resume and LinkedIn for ${career} roles. Use industry-specific keywords.`, type: 'Resume' },
    { day: 7, week: 1, title: 'Week 1 Assessment', activity: 'Self-evaluate progress. Complete an online quiz related to your field.', type: 'Assessment' },
    { day: 8, week: 2, title: `${career} Fundamentals`, activity: `Study core concepts in ${career}. Read 2 industry articles or book chapters.`, type: 'Learning' },
    { day: 9, week: 2, title: 'Tool Mastery', activity: `Learn the primary software tools used in ${career}. Complete one tutorial.`, type: 'Learning' },
    { day: 10, week: 2, title: 'Case Study Analysis', activity: `Analyze 2 real-world case studies in ${career}. Write key learnings.`, type: 'Project' },
    { day: 11, week: 2, title: 'Logical Reasoning', activity: 'Solve 15 logical reasoning puzzles. Focus on pattern recognition and analytical thinking.', type: 'Practice' },
    { day: 12, week: 2, title: 'Industry Research', activity: `Write a 1-page industry overview for ${career}. Include trends, challenges, opportunities.`, type: 'Project' },
    { day: 13, week: 2, title: 'Networking Sprint', activity: `Connect with 10 professionals in ${career} on LinkedIn. Engage with their content.`, type: 'Networking' },
    { day: 14, week: 2, title: 'Week 2 Assessment', activity: 'Complete a relevant industry quiz or certification practice test.', type: 'Assessment' },
    { day: 15, week: 3, title: 'Mini Project', activity: `Start a small project demonstrating ${career} skills. Define scope and deliverables.`, type: 'Project' },
    { day: 16, week: 3, title: `${strongSkills[0] || 'Key Strength'} Enhancement`, activity: `Further develop your strongest skill: ${strongSkills[0] || 'key competency'}. Aim for mastery.`, type: 'Learning' },
    { day: 17, week: 3, title: 'Presentation Skills', activity: 'Create a professional 10-slide presentation showcasing your project findings.', type: 'Project' },
    { day: 18, week: 3, title: 'Data Interpretation', activity: 'Practice reading and interpreting graphs, tables, and data charts (20 problems).', type: 'Practice' },
    { day: 19, week: 3, title: 'Certification Research', activity: `Identify top 3 certifications for ${career}. Enroll in one preparation course.`, type: 'Learning' },
    { day: 20, week: 3, title: 'Mock Interview Prep', activity: 'Research top 20 interview questions for your role. Write structured STAR answers.', type: 'Practice' },
    { day: 21, week: 3, title: 'Week 3 Assessment', activity: 'Complete your mini project. Present it to a friend or mentor for feedback.', type: 'Assessment' },
    { day: 22, week: 4, title: 'Mock Interview #1', activity: `Practice 30-minute mock interview for ${career}. Focus on technical questions.`, type: 'Practice' },
    { day: 23, week: 4, title: 'Portfolio Building', activity: 'Compile your best work samples into a professional portfolio document or website.', type: 'Project' },
    { day: 24, week: 4, title: 'Apply to Roles', activity: `Apply to 5 ${career} positions. Tailor each application with specific keywords.`, type: 'Networking' },
    { day: 25, week: 4, title: 'Aptitude Revision', activity: 'Revise all 5 aptitude categories. Focus on weak areas identified in your Career Compass result.', type: 'Practice' },
    { day: 26, week: 4, title: 'Industry Event', activity: 'Attend a webinar or virtual conference in your field. Network with attendees.', type: 'Networking' },
    { day: 27, week: 4, title: 'Mock Interview #2', activity: 'Full behavioral + technical mock interview. Record yourself for self-review.', type: 'Practice' },
    { day: 28, week: 4, title: 'Skill Reinforcement', activity: `Spend 3 hours practicing the skill gap identified in your Career Compass report.`, type: 'Practice' },
    { day: 29, week: 4, title: 'Follow-Up & Network', activity: 'Follow up on applications. Add 5 more industry contacts on LinkedIn.', type: 'Networking' },
    { day: 30, week: 4, title: 'Month Review', activity: 'Final review: document achievements, update portfolio, set next month goals.', type: 'Assessment' }
  ];
  return activities;
}

export function generateCareerPlan(
  career: string,
  aptitudeScore: number,
  readinessScore: number,
  weakSkills: string[],
  strongSkills: string[]
): CareerPlan {
  // Normalize career to match available templates
  let planKey = career;
  if (career.toLowerCase().includes('hr') || career.toLowerCase().includes('recruit') || career.toLowerCase().includes('talent')) {
    planKey = 'HR Recruiter';
  } else if (career.toLowerCase().includes('financ') || career.toLowerCase().includes('invest') || career.toLowerCase().includes('banking')) {
    planKey = 'Financial Analyst';
  } else if (career.toLowerCase().includes('data') || career.toLowerCase().includes('analytics') || career.toLowerCase().includes('bi')) {
    planKey = 'Data Analyst';
  }

  const days = careerActivities[planKey] || generateGenericPlan(career, weakSkills, strongSkills);

  // Adapt based on aptitude score - add extra aptitude days if score is low
  if (aptitudeScore < 50) {
    // Replace some learning days with aptitude practice
    if (days[2]) days[2].activity = `Aptitude practice (your score: ${aptitudeScore}%). Focus on Quantitative Aptitude - 30 problems today. ` + days[2].activity;
    if (days[9]) days[9].activity = `Logical Reasoning drill (20 problems). ` + days[9].activity;
    if (days[18]) days[18].activity = `Data Interpretation practice (15 problems). ` + days[18].activity;
  }

  const weeklyGoals = [
    `Week 1: Establish foundation - Review evaluation, optimize resume, study ${career} fundamentals, identify key tools`,
    `Week 2: Build technical skills - Master core tools, complete industry research, expand professional network`,
    `Week 3: Apply knowledge - Complete mini project, practice mock interviews, prepare portfolio materials`,
    `Week 4: Job-ready - Final mock interviews, apply to real positions, follow up with applications`
  ];

  const finalGoal = `Secure interviews at 3+ companies for ${career} roles and achieve a readiness score above ${Math.min(readinessScore + 20, 95)}% in your next Career Compass evaluation.`;

  return { career, days, weeklyGoals, finalGoal };
}
