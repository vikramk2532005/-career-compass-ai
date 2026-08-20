import { readDB, Assessment, AssessmentResult } from './db';

// Helper to calculate averages
const getAverage = (obj: Record<string, any>): number => {
  const values = Object.values(obj || {});
  if (values.length === 0) return 0;
  const numericValues = values.map(val => {
    const num = Number(val);
    return isNaN(num) ? 3 : num;
  });
  return numericValues.reduce((sum, val) => sum + val, 0) / numericValues.length;
};

/**
 * Local deterministic AI Engine analyzer
 */
function analyzeLocally(assessment: Omit<Assessment, 'id' | 'createdAt'>): AssessmentResult {
  const db = readDB();
  const weights = db.settings.scoringWeights;

  // 1. Academic Score (15%)
  let cgpaNum = parseFloat(assessment.personalInfo.cgpa || '7.5');
  if (isNaN(cgpaNum)) {
    cgpaNum = 7.5;
  }
  const academicScore = Math.min(100, Math.max(50, (cgpaNum / 10) * 100));

  // 2. Experience Score (25%)
  let expPoints = 0;
  const exp = assessment.experience;
  const internshipCount = Number(exp.internshipCount) || 0;
  const certificationsCount = Number(exp.certificationsCount) || 0;
  expPoints += internshipCount * 20;
  if (exp.workExperience && exp.workExperience.trim().length > 5) expPoints += 25;
  if (exp.liveProjects && exp.liveProjects.trim().length > 5) expPoints += 20;
  expPoints += certificationsCount * 15;
  if (exp.workshops && exp.workshops.trim().length > 5) expPoints += 10;
  if (exp.leadershipRoles && exp.leadershipRoles.trim().length > 5) expPoints += 15;
  if (exp.competitions && exp.competitions.trim().length > 5) expPoints += 15;
  const experienceScore = Math.min(100, Math.max(40, expPoints));

  // 3. Skills Score (35%)
  const techScore = (getAverage(assessment.techSkills) / 5) * 100;
  const aiScore = (getAverage(assessment.aiSkills) / 5) * 100;
  const profScore = (getAverage(assessment.profSkills) / 5) * 100;
  const skillsScore = (techScore + aiScore + profScore) / 3;

  // 4. Domain Knowledge Score (25%)
  const domainScore = (getAverage(assessment.domainSkills) / 5) * 100;

  // Calculate Weighted Career Readiness Score
  const rawReadiness =
    (academicScore * weights.academic) / 100 +
    (experienceScore * weights.experience) / 100 +
    (skillsScore * weights.skills) / 100 +
    (domainScore * weights.domain) / 100;
  const careerReadinessScore = Math.round(Math.min(100, Math.max(30, rawReadiness)));

  // Calculate Matches with Roles
  const prefCareer = assessment.personalInfo.preferredCareer;
  const specialization = assessment.personalInfo.specialization;

  const roles = [
    { name: 'HR', req: ['Communication', 'Leadership', 'Emotional Intelligence', 'Time Management'], spec: 'HR' },
    { name: 'Finance', req: ['Excel', 'SQL', 'Critical Thinking', 'Problem Solving'], spec: 'Finance' },
    { name: 'Marketing', req: ['Communication', 'Creativity', 'Adaptability', 'SQL'], spec: 'Marketing' },
    { name: 'Operations', req: ['Problem Solving', 'Decision Making', 'Excel', 'Time Management'], spec: 'Operations' },
    { name: 'Business Analytics', req: ['SQL', 'Power BI', 'Python', 'Critical Thinking', 'Tableau'], spec: 'Business Analytics' },
    { name: 'Supply Chain', req: ['Negotiation', 'Problem Solving', 'Time Management', 'Excel'], spec: 'Supply Chain' },
    { name: 'Consulting', req: ['Problem Solving', 'Critical Thinking', 'Communication', 'Decision Making'], spec: 'Consulting' },
    { name: 'Product Management', req: ['Leadership', 'Adaptability', 'Teamwork', 'Critical Thinking'], spec: 'Marketing' },
    { name: 'Entrepreneurship', req: ['Creativity', 'Decision Making', 'Negotiation', 'Leadership'], spec: 'Marketing' }
  ];

  const calculatedMatches = roles.map(role => {
    let score = 55; // base match

    // Add for specialization matching
    if (specialization === role.spec) score += 20;

    // Check skills
    let skillSum = 0;
    let skillCount = 0;
    role.req.forEach(s => {
      // Find rating in tech, ai, or professional
      const r = assessment.techSkills[s] || assessment.aiSkills[s] || assessment.profSkills[s] || 3;
      skillSum += r;
      skillCount++;
    });
    const avgSkillRating = skillSum / skillCount;
    score += (avgSkillRating - 3) * 10; // -20 to +20 depending on skill rating

    if (role.name === prefCareer) {
      score += 10; // boost for preferred career
    }

    return {
      name: role.name,
      matchPercent: Math.round(Math.min(99, Math.max(45, score)))
    };
  });

  // Sort matches descending
  calculatedMatches.sort((a, b) => b.matchPercent - a.matchPercent);

  // Top recommended
  const topCareers = calculatedMatches.slice(0, 3).map(m => m.name);
  const preferredMatch = calculatedMatches.find(m => m.name === prefCareer) || { matchPercent: 75 };

  // Strengths & Weaknesses
  const allSkills = {
    ...assessment.techSkills,
    ...assessment.aiSkills,
    ...assessment.profSkills
  };

  const strengths: string[] = [];
  const weaknesses: string[] = [];

  Object.entries(allSkills).forEach(([skill, rating]) => {
    if (rating >= 4) strengths.push(skill);
    if (rating <= 2) weaknesses.push(skill);
  });

  // Add default strengths/weaknesses if empty
  if (strengths.length === 0) strengths.push('Adaptability', 'Communication');
  if (weaknesses.length === 0) weaknesses.push('SQL', 'Power BI');

  // Gaps analysis for preferred career
  const prefRoleConfig = roles.find(r => r.name === prefCareer) || roles[0];
  const skillGaps = prefRoleConfig.req.filter(s => (allSkills[s] || 3) < 4);
  if (skillGaps.length === 0) {
    // Add one related technical gap
    skillGaps.push(prefCareer === 'Finance' ? 'Excel Financial Modeling' : 'AI Data Analytics');
  }

  const areasForImprovement = skillGaps.map(g => `${g} capability development`);

  // Personalized Roadmap
  const day30: string[] = [];
  const day60: string[] = [];
  const day90: string[] = [];

  // Generate actionable items depending on gaps
  if (prefCareer === 'Finance') {
    day30.push('Complete an Advanced Excel financial modeling crash course (LBO/DCF models).');
    day30.push('Review corporate finance formulas: WACC, NPV, IRR, and capital asset pricing.');
    day60.push('Pass CFA Level 1 or standard NISM certifications to build validation.');
    day60.push('Practice interpreting real annual reports of top Nifty 50 companies.');
    day90.push('Participate in virtual trading competitions or valuation case studies.');
    day90.push('Prepare investment pitches for corporate finance interviews.');
  } else if (prefCareer === 'Business Analytics') {
    day30.push('Master SQL Joins, Window Functions, and subqueries on HackerRank/LeetCode.');
    day30.push('Build 3 interactive dashboards on Power BI or Tableau using public datasets.');
    day60.push('Learn basic Python scripting for pandas, numpy, and descriptive statistics.');
    day60.push('Complete certifications in Google Data Analytics or Microsoft PL-300.');
    day90.push('Create a comprehensive end-to-end analytics project on GitHub.');
    day90.push('Learn A/B testing modeling and conversion rate optimization metrics.');
  } else if (prefCareer === 'Marketing') {
    day30.push('Complete Google Analytics 4 (GA4) and Google Ads search certifications.');
    day30.push('Deconstruct 3 brand positioning campaigns and write marketing case studies.');
    day60.push('Build practical skills in SEO copywriting, Canva designs, and Meta Ads manager.');
    day60.push('Work on a live marketing project creating social media strategies for small businesses.');
    day90.push('Learn how to design GTM strategies, product pricing, and distribution models.');
    day90.push('Prepare marketing metrics reports modeling customer acquisition cost (CAC) and LTV.');
  } else if (prefCareer === 'HR') {
    day30.push('Study strategic talent acquisition frameworks and labor compliance codes.');
    day30.push('Familiarize yourself with HRIS tools (Workday, BambooHR) and metrics.');
    day60.push('Earn an introductory SHRM or HRCI credential to validate core expertise.');
    day60.push('Learn how to design employee engagement surveys and organizational structures.');
    day90.push('Design a mockup training workshop module and compensation audit spreadsheet.');
    day90.push('Practice behavioral event interview (BEI) styling and mock negotiations.');
  } else if (prefCareer === 'Operations' || prefCareer === 'Supply Chain') {
    day30.push('Study Lean Six Sigma Green Belt manuals and learn DMAIC steps.');
    day30.push('Understand warehouse design concepts, WMS workflows, and sorting automations.');
    day60.push('Obtain Six Sigma Green Belt or introductory APICS CSCP certifications.');
    day60.push('Build dynamic inventory management dashboards in Excel modeling EOQ.');
    day90.push('Analyze logistics operations and bottleneck scenarios using case study packs.');
    day90.push('Practice negotiations and vendor selection scorecard calculations.');
  } else {
    // Consulting, PM, Entrepreneurship
    day30.push('Master case interview frameworks (market entry, profitability, mergers).');
    day30.push('Practice daily mental math and structure problem-solving trees.');
    day60.push('Read product teardowns and design a product requirement document (PRD).');
    day60.push('Participate in case study competitions and live advisory projects.');
    day90.push('Present strategic slide decks modeling market sizing and revenue charts.');
    day90.push('Prepare a comprehensive pitch deck for startup ideas or product extensions.');
  }

  // Fallbacks if list is thin
  if (day30.length < 2) day30.push('Familiarize yourself with ChatGPT/Gemini prompt engineering.');
  if (day60.length < 2) day60.push('Earn 1 industry certification related to your target role.');
  if (day90.length < 2) day90.push('Conduct 3 informational interviews with MBA alumni in your field.');

  const actionPlan30_60_90 = `### 30-Day Focus: Foundations & Technical Mastery
${day30.map(item => `- ${item}`).join('\n')}

### 60-Day Focus: Certifications & Hands-on Projects
${day60.map(item => `- ${item}`).join('\n')}

### 90-Day Focus: Networking, Case prep & Interview Readiness
${day90.map(item => `- ${item}`).join('\n')}`;

  const mentorSummary = `Dear ${assessment.personalInfo.fullName}, based on your MBA background in ${specialization} and assessment answers, you show a strong readiness index of ${careerReadinessScore}%. Your profile indicates exceptional strengths in ${strengths.slice(0, 3).join(', ')}. 

To land a premium placement in ${prefCareer}, you should immediately target your identified gaps in ${skillGaps.slice(0, 2).join(' and ')}. Focus on completing relevant projects and credentials over the next 60 days. With consistent execution of the 30/60/90-day roadmap, you will stand out to elite recruiters.`;

  return {
    careerReadinessScore,
    careerMatchPercent: preferredMatch.matchPercent,
    topCareers,
    strengths: strengths.slice(0, 5),
    weaknesses: weaknesses.slice(0, 5),
    skillGaps,
    areasForImprovement,
    techScore: Math.round(techScore),
    aiScore: Math.round(aiScore),
    profScore: Math.round(profScore),
    domainScore: Math.round(domainScore),
    roadmap: { day30, day60, day90 },
    actionPlan30_60_90,
    mentorSummary
  };
}

/**
 * Main AI Engine Entry point
 */
export async function runAIEngine(
  assessment: Omit<Assessment, 'id' | 'createdAt'>
): Promise<AssessmentResult> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    // Run local rule engine
    return analyzeLocally(assessment);
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        response_format: { type: 'json_object' },
        messages: [
          {
            role: 'system',
            content: `You are an elite MBA Career Mentor AI. Your job is to analyze the student assessment data and return a JSON object with this exact structure:
            {
              "careerReadinessScore": number (30-100),
              "careerMatchPercent": number (30-100),
              "topCareers": string[] (3 career recommendations),
              "strengths": string[] (up to 5 strengths),
              "weaknesses": string[] (up to 5 weaknesses),
              "skillGaps": string[] (gaps to be addressed),
              "areasForImprovement": string[] (areas to focus on),
              "techScore": number (0-100),
              "aiScore": number (0-100),
              "profScore": number (0-100),
              "domainScore": number (0-100),
              "roadmap": {
                "day30": string[] (3-4 action items),
                "day60": string[] (3-4 action items),
                "day90": string[] (3-4 action items)
              },
              "actionPlan30_60_90": string (markdown formatting summarizing the action items),
              "mentorSummary": string (paragraph writing of motivational expert advice customized with their name and career choice)
            }`
          },
          {
            role: 'user',
            content: JSON.stringify(assessment)
          }
        ]
      })
    });

    if (!response.ok) {
      console.warn('OpenAI API request failed, falling back to local analysis');
      return analyzeLocally(assessment);
    }

    const data = await response.json();
    const resultText = data.choices[0].message.content;
    return JSON.parse(resultText) as AssessmentResult;
  } catch (error) {
    console.error('Failed to query OpenAI API, falling back to local analysis', error);
    return analyzeLocally(assessment);
  }
}
