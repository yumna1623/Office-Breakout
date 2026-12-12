export const GAME_DURATION = 120; // 2 minutes

export const SCORES = {
  COLLECT_FILE: 5,
  HIT_BOSS: 20,
  HIT_COLLEAGUE: 10,
  SARCASTIC_ROAST: 50,
  RUDE_ROAST: 40,
  CUSTOM_ROAST: 45,
  COWORKER_LAUGH: 25,
  SLAP: 15,
  PRINTER_AVALANCHE: 30,
};

export const BOSS_DIALOGUES = [
  'WHY ARE YOU NOT WORKING?',
  'I GAVE YOU 15 TASKS! WHY AREN\'T THEY DONE?',
  'WHERE IS MY REPORT?',
  'STOP WASTING COMPANY TIME!',
  'I AM YOUR BOSS!',
  'GET BACK TO WORK!',
  'WHY ARE YOU WALKING AROUND?',
  'I WANT THAT REPORT NOW!',
];

export const SARCASTIC_COMEBACKS = [
  'I thought you hired a team, not a superhero.',
  'Do you pay me in salary or suffering?',
  "I'm not relaxing. I'm optimizing my productivity.",
  'Have you tried turning your attitude off and on again?',
  'Is that a deadline or a threat?',
  'Your management skills are still loading.',
  'I would work faster if your expectations were slower.',
  "I'm working on it. Unlike your management skills.",
  "Maybe the problem isn't the employee.",
  'Another task? How original.',
];

export const RUDE_COMEBACKS = [
  "Stop shouting. Your brain isn't processing faster.",
  'Maybe manage the company instead of managing me.',
  "Congratulations. You're my least favourite notification.",
  'You want another report? Write one yourself.',
  'Your attitude needs a software update.',
  "I'm an employee, not your personal robot.",
  'You should try doing some actual work.',
  'Your expectations are as unrealistic as your leadership.',
  "I'm not your personal assistant.",
  'Get a hobby other than disturbing employees.',
];

export const BOSS_REACTIONS = {
  sarcastic: [
    'Wait... what did you just say?!',
    'Are you seriously being sarcastic right now?!',
    '*Rolls eyes* Unbelievable!',
  ],
  rude: [
    'EXCUSE ME?! THAT IS INSUBORDINATION!',
    'HOW DARE YOU TALK TO YOUR MANAGER LIKE THAT?!',
    'YOU ARE ON THIN ICE, PAL!',
  ],
  custom: [
    'I... I don\'t even have a corporate policy for that!',
    'HR IS GOING TO HEAR ABOUT THIS!',
    'WHAT KIND OF RESPONSE IS THAT?!',
  ],
};

export const ACHIEVEMENTS = {
  CORPORATE_MENACE: {
    id: 'CORPORATE_MENACE',
    title: 'CORPORATE MENACE',
    desc: 'Landed 3 successful roasts!',
  },
  NOT_YOUR_SUPERHERO: {
    id: 'NOT_YOUR_SUPERHERO',
    title: 'NOT YOUR SUPERHERO',
    desc: 'Triggered the legendary superhero comeback!',
  },
  HR_NIGHTMARE: {
    id: 'HR_NIGHTMARE',
    title: "HR'S WORST NIGHTMARE",
    desc: 'Caused massive office chaos!',
  },
};

export function getRanking(score) {
  if (score >= 400) return 'Corporate Menace';
  if (score >= 280) return "HR's Worst Nightmare";
  if (score >= 180) return 'Office Disaster';
  if (score >= 90) return 'Professional Time Waster';
  return 'Employee of the Chaos';
}
