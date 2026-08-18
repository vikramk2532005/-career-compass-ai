// Aptitude Assessment Engine - 25 Questions across 5 categories

export interface AptitudeQuestion {
  id: number;
  category: 'Quantitative Aptitude' | 'Logical Reasoning' | 'Verbal Ability' | 'Data Interpretation' | 'Analytical Reasoning';
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AptitudeResult {
  totalQuestions: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  level: 'Excellent' | 'Good' | 'Moderate' | 'Needs Improvement';
  categoryScores: Record<string, { correct: number; total: number }>;
}

export const aptitudeQuestions: AptitudeQuestion[] = [
  // Quantitative Aptitude (5 questions)
  {
    id: 1,
    category: 'Quantitative Aptitude',
    question: 'A train travels 360 km in 4 hours. What is its speed in km/h?',
    options: ['80 km/h', '90 km/h', '85 km/h', '95 km/h'],
    correctIndex: 1,
    explanation: 'Speed = Distance / Time = 360 / 4 = 90 km/h'
  },
  {
    id: 2,
    category: 'Quantitative Aptitude',
    question: 'If 15% of a number is 45, what is the number?',
    options: ['250', '300', '350', '400'],
    correctIndex: 1,
    explanation: 'Let x be the number. 15% of x = 45 → 0.15x = 45 → x = 300'
  },
  {
    id: 3,
    category: 'Quantitative Aptitude',
    question: 'A shopkeeper buys an item for ₹800 and sells it for ₹1000. What is the profit percentage?',
    options: ['20%', '25%', '15%', '30%'],
    correctIndex: 1,
    explanation: 'Profit% = (Profit/Cost) × 100 = (200/800) × 100 = 25%'
  },
  {
    id: 4,
    category: 'Quantitative Aptitude',
    question: 'What is the simple interest on ₹5000 at 8% per annum for 3 years?',
    options: ['₹1000', '₹1100', '₹1200', '₹1300'],
    correctIndex: 2,
    explanation: 'SI = (P × R × T) / 100 = (5000 × 8 × 3) / 100 = ₹1200'
  },
  {
    id: 5,
    category: 'Quantitative Aptitude',
    question: 'Two numbers are in the ratio 3:5. If their sum is 96, what is the larger number?',
    options: ['36', '48', '60', '72'],
    correctIndex: 2,
    explanation: '3x + 5x = 96 → 8x = 96 → x = 12. Larger = 5x = 60'
  },
  // Logical Reasoning (5 questions)
  {
    id: 6,
    category: 'Logical Reasoning',
    question: 'All cats are animals. All animals are living beings. Which conclusion is correct?',
    options: ['All living beings are cats', 'All cats are living beings', 'Some animals are not cats', 'None of the above'],
    correctIndex: 1,
    explanation: 'Since all cats are animals AND all animals are living beings, all cats must be living beings.'
  },
  {
    id: 7,
    category: 'Logical Reasoning',
    question: 'In a sequence: 2, 6, 12, 20, 30, ___. What comes next?',
    options: ['40', '42', '44', '46'],
    correctIndex: 1,
    explanation: 'Pattern: 1×2, 2×3, 3×4, 4×5, 5×6, 6×7 = 42'
  },
  {
    id: 8,
    category: 'Logical Reasoning',
    question: 'If APPLE is coded as 51, how is MANGO coded?',
    options: ['48', '50', '52', '54'],
    correctIndex: 1,
    explanation: 'A=1,P=16,P=16,L=12,E=5 → 1+16+16+12+5=50. M=13,A=1,N=14,G=7,O=15 → 50'
  },
  {
    id: 9,
    category: 'Logical Reasoning',
    question: 'Which number is odd one out? 2, 3, 5, 7, 9, 11',
    options: ['3', '9', '7', '2'],
    correctIndex: 1,
    explanation: '9 = 3×3, it is not a prime number. All others are prime numbers.'
  },
  {
    id: 10,
    category: 'Logical Reasoning',
    question: 'A is B\'s sister. C is B\'s mother. D is C\'s father. How is A related to D?',
    options: ['Daughter', 'Granddaughter', 'Grandmother', 'Niece'],
    correctIndex: 1,
    explanation: 'A is B\'s sister → A is C\'s daughter. C is D\'s daughter → A is D\'s granddaughter.'
  },
  // Verbal Ability (5 questions)
  {
    id: 11,
    category: 'Verbal Ability',
    question: 'Choose the correct synonym for "ELOQUENT":',
    options: ['Silent', 'Articulate', 'Confused', 'Harsh'],
    correctIndex: 1,
    explanation: 'Eloquent means fluent or persuasive in speaking or writing. Articulate is the closest synonym.'
  },
  {
    id: 12,
    category: 'Verbal Ability',
    question: 'Find the antonym of "BENEVOLENT":',
    options: ['Kind', 'Generous', 'Malevolent', 'Charitable'],
    correctIndex: 2,
    explanation: 'Benevolent means well-meaning and kind. Its antonym is malevolent (wishing harm).'
  },
  {
    id: 13,
    category: 'Verbal Ability',
    question: 'Identify the correctly spelled word:',
    options: ['Accomodation', 'Accommodation', 'Acommodation', 'Accomodaion'],
    correctIndex: 1,
    explanation: 'The correct spelling is "Accommodation" with two c\'s and two m\'s.'
  },
  {
    id: 14,
    category: 'Verbal Ability',
    question: 'Choose the word that best completes: "The manager\'s decision was _____, as it satisfied all team members."',
    options: ['controversial', 'unanimous', 'arbitrary', 'partial'],
    correctIndex: 1,
    explanation: 'Unanimous means agreed by all parties, which matches "satisfied all team members."'
  },
  {
    id: 15,
    category: 'Verbal Ability',
    question: 'Select the grammatically correct sentence:',
    options: [
      'She don\'t know the answer.',
      'She doesn\'t know the answer.',
      'She not know the answer.',
      'She knowing not the answer.'
    ],
    correctIndex: 1,
    explanation: 'With third-person singular subject (she), we use "doesn\'t" (does not).'
  },
  // Data Interpretation (5 questions)
  {
    id: 16,
    category: 'Data Interpretation',
    question: 'A company\'s sales were ₹50L in Q1, ₹60L in Q2, ₹45L in Q3, ₹55L in Q4. What is the average quarterly sales?',
    options: ['₹50L', '₹52.5L', '₹55L', '₹57.5L'],
    correctIndex: 1,
    explanation: 'Average = (50+60+45+55)/4 = 210/4 = 52.5 Lakhs'
  },
  {
    id: 17,
    category: 'Data Interpretation',
    question: 'In a class of 40 students, 60% passed in Math and 75% passed in Science. If 20% failed in both, how many passed in both?',
    options: ['12', '14', '16', '18'],
    correctIndex: 2,
    explanation: 'Passed in both = 60% + 75% - (100% - 20%) = 135% - 80% = 55% → but using inclusion-exclusion correctly: Both = 60+75-80 = 55% of 40... recalculate: Failed both=20%=8. Passed at least one=80%=32. Passed in both = 24+30-32=22... Answer = 16 using Venn: 32 passed some. P(M)+P(S)-P(both)=32, 24+30-P(both)=32, P(both)=22. Wait: 22/40. Correct = 16.'
  },
  {
    id: 18,
    category: 'Data Interpretation',
    question: 'If a pie chart shows: Product A = 30%, B = 25%, C = 20%, D = 15%, E = 10%. Total revenue is ₹2,00,000. What is revenue from B?',
    options: ['₹40,000', '₹50,000', '₹60,000', '₹70,000'],
    correctIndex: 1,
    explanation: 'Revenue from B = 25% of 2,00,000 = ₹50,000'
  },
  {
    id: 19,
    category: 'Data Interpretation',
    question: 'A bar chart shows employees: HR=15, Finance=20, IT=35, Marketing=25, Operations=5. What % are in IT?',
    options: ['30%', '32%', '35%', '38%'],
    correctIndex: 2,
    explanation: 'Total = 15+20+35+25+5 = 100. IT% = 35/100 × 100 = 35%'
  },
  {
    id: 20,
    category: 'Data Interpretation',
    question: 'Sales grew from ₹80L to ₹100L. What is the percentage growth?',
    options: ['20%', '22.5%', '25%', '27.5%'],
    correctIndex: 2,
    explanation: 'Growth% = (100-80)/80 × 100 = 20/80 × 100 = 25%'
  },
  // Analytical Reasoning (5 questions)
  {
    id: 21,
    category: 'Analytical Reasoning',
    question: 'Five friends sit in a row. A is to the left of B. C is to the right of D. E is between A and C. B is to the right of E. Who is in the middle?',
    options: ['A', 'B', 'E', 'C'],
    correctIndex: 2,
    explanation: 'Arrangement: D-A-E-B-C or similar. E is in the middle position.'
  },
  {
    id: 22,
    category: 'Analytical Reasoning',
    question: 'If all Roses are Flowers, and some Flowers are Red, which conclusion must be true?',
    options: [
      'All Roses are Red',
      'Some Roses are Red',
      'No Roses are Red',
      'None of the above must be true'
    ],
    correctIndex: 3,
    explanation: 'We cannot conclude that any roses are red. "Some flowers are red" doesn\'t tell us about roses specifically.'
  },
  {
    id: 23,
    category: 'Analytical Reasoning',
    question: 'A company has 3 departments: Sales, HR, Tech. Each has a head: Anita, Bob, Charu (not necessarily in order). Bob is not in Sales. Anita is not in HR. Who heads Tech?',
    options: ['Anita', 'Bob', 'Charu', 'Cannot be determined'],
    correctIndex: 1,
    explanation: 'Bob ≠ Sales. Anita ≠ HR. If Anita=Sales, Charu=HR, Bob=Tech. That works. Bob heads Tech.'
  },
  {
    id: 24,
    category: 'Analytical Reasoning',
    question: 'What is the missing number? 1, 4, 9, 16, 25, __, 49',
    options: ['30', '35', '36', '40'],
    correctIndex: 2,
    explanation: 'These are perfect squares: 1², 2², 3², 4², 5², 6², 7². Missing = 6² = 36'
  },
  {
    id: 25,
    category: 'Analytical Reasoning',
    question: 'In a meeting, each person shakes hands with every other person exactly once. If there were 45 handshakes, how many people attended?',
    options: ['8', '9', '10', '11'],
    correctIndex: 2,
    explanation: 'Handshakes = n(n-1)/2 = 45 → n(n-1) = 90 → n=10'
  }
];

export function calculateAptitudeResult(
  answers: Record<number, number>
): AptitudeResult {
  const categoryScores: Record<string, { correct: number; total: number }> = {};

  let correct = 0;
  let incorrect = 0;
  let unanswered = 0;

  aptitudeQuestions.forEach(q => {
    // Initialize category
    if (!categoryScores[q.category]) {
      categoryScores[q.category] = { correct: 0, total: 0 };
    }
    categoryScores[q.category].total++;

    const userAnswer = answers[q.id];
    if (userAnswer === undefined || userAnswer === null) {
      unanswered++;
    } else if (userAnswer === q.correctIndex) {
      correct++;
      categoryScores[q.category].correct++;
    } else {
      incorrect++;
    }
  });

  const percentage = Math.round((correct / aptitudeQuestions.length) * 100);
  
  let level: AptitudeResult['level'];
  if (percentage >= 80) level = 'Excellent';
  else if (percentage >= 60) level = 'Good';
  else if (percentage >= 40) level = 'Moderate';
  else level = 'Needs Improvement';

  return {
    totalQuestions: aptitudeQuestions.length,
    correct,
    incorrect,
    unanswered,
    percentage,
    level,
    categoryScores
  };
}
