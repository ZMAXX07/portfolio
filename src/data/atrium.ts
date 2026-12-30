export interface AtriumStationMeta {
  id: 'profile' | 'missions' | 'arsenal' | 'history' | 'comms';
  index: string;
  code: string;
  label: string;
  detail: string;
  preview: string;
  position: [number, number, number];
  rotationY: number;
  accent: string;
  targetSection: string;
}

export const ATRIUM_STATIONS: AtriumStationMeta[] = [
  {
    id: 'profile',
    index: '01',
    code: 'SEC-01',
    label: 'PLAYER PROFILE',
    detail: 'About Aslam Hussain — B.Tech CSE (AI & ML), background, unedited portrait & gaming focus.',
    preview: 'AITS Kadapa · CGPA 8.33/10 · 2023–2027',
    position: [-6.4, 0, 1.4],
    rotationY: Math.PI * 0.44,
    accent: '#ECE9E1',
    targetSection: '#about',
  },
  {
    id: 'missions',
    index: '02',
    code: 'SEC-02',
    label: 'MISSION DATABASE',
    detail: 'Interactive split-view mission select console across all seven engineering dossiers.',
    preview: 'ORQESTRA · MotionBeast Ultra · VBCUA · +4',
    position: [-5.4, 0, -4.4],
    rotationY: Math.PI * 0.22,
    accent: '#D99B26',
    targetSection: '#work',
  },
  {
    id: 'arsenal',
    index: '03',
    code: 'SEC-03',
    label: 'TECH ARSENAL',
    detail: 'Six-bay hardware loadout deck cross-referencing verified skills against live projects.',
    preview: 'Python · FastAPI · React · Gemini · Whisper',
    position: [0, 0, -7.8],
    rotationY: 0,
    accent: '#6E93A6',
    targetSection: '#capabilities',
  },
  {
    id: 'history',
    index: '04',
    code: 'SEC-04',
    label: 'CAREER HISTORY',
    detail: 'Service record ledger covering education, Google Cloud GenAI internship & credentials.',
    preview: 'Google Cloud GenAI 120h · B.Tech CSE AI/ML',
    position: [5.4, 0, -4.4],
    rotationY: -Math.PI * 0.22,
    accent: '#9EB0BE',
    targetSection: '#experience',
  },
  {
    id: 'comms',
    index: '05',
    code: 'SEC-05',
    label: 'COMMS TERMINAL',
    detail: 'Direct communication hub with email relay, GitHub, LinkedIn & resume access status.',
    preview: 'Email · GitHub (ZMAXX07) · LinkedIn',
    position: [6.4, 0, 1.4],
    rotationY: -Math.PI * 0.44,
    accent: '#D99B26',
    targetSection: '#contact',
  },
];
