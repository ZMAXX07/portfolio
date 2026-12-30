export interface SkillItem {
  name: string;
  projects: string[]; // IDs from PROJECTS
}

export interface SkillGroup {
  index: string;
  category: string;
  skills: SkillItem[];
}

export const SKILL_GROUPS: SkillGroup[] = [
  {
    index: '01',
    category: 'LANGUAGES',
    skills: [
      { name: 'Python', projects: ['orqestra', 'motionbeast-ultra', 'vbcua'] },
      { name: 'JavaScript', projects: [] },
      { name: 'TypeScript', projects: ['orqestra', 'notx-connect'] },
      { name: 'SQL', projects: ['orqestra', 'vbcua'] },
    ],
  },
  {
    index: '02',
    category: 'AI / ML',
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
    index: '03',
    category: 'BACKEND',
    skills: [
      { name: 'FastAPI', projects: ['orqestra', 'vbcua'] },
      { name: 'Flask', projects: ['motionbeast-ultra'] },
      { name: 'REST APIs', projects: ['orqestra', 'motionbeast-ultra', 'vbcua'] },
      { name: 'JWT Authentication', projects: ['vbcua'] },
    ],
  },
  {
    index: '04',
    category: 'FRONTEND',
    skills: [
      { name: 'React.js', projects: ['orqestra', 'motionbeast-ultra', 'notx-connect'] },
      { name: 'Tailwind CSS', projects: ['notx-connect'] },
      { name: 'HTML', projects: [] },
      { name: 'CSS', projects: [] },
    ],
  },
  {
    index: '05',
    category: 'DATABASES & TOOLS',
    skills: [
      { name: 'PostgreSQL', projects: ['orqestra'] },
      { name: 'SQLite', projects: ['vbcua'] },
      { name: 'Firebase', projects: ['notx-connect'] },
      { name: 'Supabase', projects: ['orqestra'] },
      { name: 'Git', projects: [] },
      { name: 'GitHub', projects: [] },
      { name: 'Docker', projects: ['motionbeast-ultra'] },
    ],
  },
];
