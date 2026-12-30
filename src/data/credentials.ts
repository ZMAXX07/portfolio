export interface CredentialEntry {
  index: string;
  category: 'VIRTUAL INTERNSHIP' | 'ACADEMIC STANDING';
  title: string;
  issuer: string;
  period: string;
  detail: string;
}

export const CREDENTIALS: CredentialEntry[] = [
  {
    index: '01',
    category: 'VIRTUAL INTERNSHIP',
    title: 'Google Cloud Generative AI Virtual Internship',
    issuer: 'SmartBridge Educational Services Pvt. Ltd. · APSCHE',
    period: '2026',
    detail: '120 hours completed',
  },
  {
    index: '02',
    category: 'ACADEMIC STANDING',
    title: 'B.Tech CSE (AI & ML) — Cumulative GPA',
    issuer: 'Annamacharya Institute of Technology and Sciences, Autonomous',
    period: '2023–2027',
    detail: 'CGPA 8.33 / 10',
  },
];
