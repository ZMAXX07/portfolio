export interface TimelineEntry {
  id: string;
  period: string;
  type: 'INTERNSHIP' | 'EDUCATION';
  title: string;
  organization: string;
  meta: string[];
  description?: string;
}

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: 'google-cloud-genai-2026',
    period: '2026',
    type: 'INTERNSHIP',
    title: 'Google Cloud Generative AI Virtual Internship',
    organization: 'SmartBridge Educational Services Pvt. Ltd. in collaboration with APSCHE',
    meta: ['120 HOURS', 'VIRTUAL INTERNSHIP', 'GENERATIVE AI'],
  },
  {
    id: 'btech-aits-2023-2027',
    period: '2023 — 2027',
    type: 'EDUCATION',
    title: 'B.Tech in Computer Science & Engineering (AI & ML)',
    organization: 'Annamacharya Institute of Technology and Sciences, Autonomous, Kadapa',
    meta: ['CGPA 8.33 / 10', 'UNDERGRADUATE', 'KADAPA, AP'],
  },
];
