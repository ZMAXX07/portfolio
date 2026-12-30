export interface AtriumStationMeta {
  id: 'systems' | 'ai' | 'archive';
  index: string;
  label: string;
  detail: string;
  projects: string;
  position: [number, number, number];
  rotationY: number;
  accent: string;
  targetSection: string;
}

export const ATRIUM_STATIONS: AtriumStationMeta[] = [
  {
    id: 'systems',
    index: '01',
    label: 'SYSTEMS BAY',
    detail: 'Production full-stack platforms, REST/WebSocket APIs, Dockerized media engines & PWA ecosystems.',
    projects: 'ORQESTRA · MotionBeast Ultra · NOTX Connect',
    position: [-5.6, 0, -3.4],
    rotationY: Math.PI * 0.24,
    accent: '#FF5A1F',
    targetSection: '#work',
  },
  {
    id: 'ai',
    index: '02',
    label: 'INTELLIGENCE BAY',
    detail: 'Speech transcription, semantic scoring, Google Gemini workflows & human-in-the-loop AI systems.',
    projects: 'VBCUA · AI Content Detection · KAI NOTES',
    position: [5.6, 0, -3.4],
    rotationY: -Math.PI * 0.24,
    accent: '#8FA395',
    targetSection: '#work',
  },
  {
    id: 'archive',
    index: '03',
    label: 'SECTOR ARCHIVE',
    detail: 'All seven engineering case studies, technical stack matrix, background log & contact.',
    projects: '07 Case Studies · EduVault · Verified Stack',
    position: [0, 0, -7.8],
    rotationY: 0,
    accent: '#F1EFEA',
    targetSection: '#work',
  },
];
