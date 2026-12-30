export interface SkillItem {
  name: string;
  projects: string[]; // IDs from PROJECTS
}

export interface SkillGroup {
  index: string;
  code: string;
  category: string;
  skills: SkillItem[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    code: 'SYS-LANG',
    category: 'Programming Languages',
    skills: [
      { name: 'Python', projects: ['orqestra', 'motionbeast-ultra', 'vbcua'] },
      { name: 'JavaScript', projects: [] },
      { name: 'TypeScript', projects: ['orqestra', 'notx-connect'] },
      { name: 'SQL', projects: ['orqestra', 'vbcua'] },
    ],
  },
  {
    index: '02',
    code: 'SYS-FE',
    category: 'Frontend Development',
    skills: [
      { name: 'React.js', projects: ['orqestra', 'motionbeast-ultra', 'notx-connect'] },
      { name: 'Tailwind CSS', projects: ['notx-connect'] },
      { name: 'HTML', projects: [] },
      { name: 'CSS', projects: [] },
    ],
  },
  {
    index: '03',
    code: 'SYS-BE',
    category: 'Backend Development',
    skills: [
      { name: 'FastAPI', projects: ['orqestra', 'vbcua'] },
      { name: 'Flask', projects: ['motionbeast-ultra'] },
      { name: 'REST APIs', projects: ['orqestra', 'motionbeast-ultra', 'vbcua'] },
      { name: 'JWT Authentication', projects: ['vbcua'] },
    ],
  },
  {
    index: '04',
    code: 'SYS-AI',
    category: 'AI & Machine Learning',
    skills: [
      { name: 'Machine Learning', projects: ['vbcua'] },
      { name: 'NLP', projects: ['vbcua'] },
      { name: 'Generative AI', projects: ['orqestra', 'vbcua'] },
      { name: 'Prompt Engineering', projects: ['orqestra', 'vbcua'] },
      { name: 'Google Gemini', projects: ['orqestra', 'vbcua'] },
      { name: 'OpenAI Whisper', projects: ['vbcua'] },
      { name: 'Hugging Face', projects: [] },
    ],
  },
  {
    index: '05',
    code: 'SYS-DB',
    category: 'Databases',
    skills: [
      { name: 'PostgreSQL', projects: ['orqestra'] },
      { name: 'SQLite', projects: ['vbcua'] },
      { name: 'Firebase', projects: ['notx-connect'] },
      { name: 'Supabase', projects: ['orqestra'] },
    ],
  },
  {
    index: '06',
    code: 'SYS-OPS',
    category: 'Developer Tools',
    skills: [
      { name: 'Git', projects: [] },
      { name: 'GitHub', projects: [] },
      { name: 'Docker', projects: ['motionbeast-ultra'] },
    ],
  },
];
