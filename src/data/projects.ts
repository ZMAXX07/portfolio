export interface FlowNode {
  label: string;
  sub?: string;
  accent?: 'signal' | 'sage' | 'neutral';
}

export interface TechRationale {
  name: string;
  reason: string;
}

export interface ChallengeItem {
  challenge: string;
  solution: string;
}

export interface ProjectCaseStudy {
  id: string;
  slug: string;
  index: string;
  title: string;
  category: string;
  subtitle: string;
  statusLabel?: string;
  summary: string;
  overview: string;
  problem: string;
  approach: string;
  contribution: string[];
  techStack: string[];
  techRationale: TechRationale[];
  features: string[];
  challenges: ChallengeItem[];
  outcomes: string[];
  highlights?: { value: string; label: string }[];
  architectureFlow: FlowNode[];
  architectureCaption: string;
  liveUrl?: string;
  githubUrl?: string;
  plateVariant:
    | 'orqestra'
    | 'motionbeast'
    | 'vbcua'
    | 'notx'
    | 'ai-detection'
    | 'kai-notes'
    | 'eduvault';
  layout: 'media-left' | 'media-right';
  imageAspect: 'wide' | 'portrait';
  /** True when stack/repo details have not yet been supplied for verification */
  detailsPending?: boolean;
  missingDetailsNote?: string;
}

export const PROJECTS: ProjectCaseStudy[] = [
  {
    id: 'orqestra',
    slug: 'orqestra',
    index: '01',
    title: 'ORQESTRA',
    category: 'AI-Assisted Operations',
    subtitle: 'AI-Assisted Business Operations Platform',
    statusLabel: 'LIVE',
    summary:
      'Operational software uniting inventory, customers, order approval workflows, sequential PDF invoicing, multi-tenant real-time sync, and AI-assisted order intake with human approval.',
    overview:
      'Built to bring structured reliability to day-to-day business operations. ORQESTRA pairs a FastAPI and PostgreSQL/Supabase core with a React + TypeScript interface so teams manage inventory, customers, approvals, and sequential invoices in real time. Google Gemini assists with order intake while keeping a human approval gate before state commits.',
    problem:
      'Day-to-day business operations frequently fragment across disconnected spreadsheets, ad-hoc order messages, and manual invoicing — increasing the risk of stock inconsistencies, skipped approvals, and duplicate invoice numbering.',
    approach:
      'Designed a unified operational platform backed by transaction-safe PostgreSQL operations and real-time Supabase synchronization. Rather than letting AI mutate business records autonomously, Google Gemini assists at order intake and hands structured drafts to a mandatory human approval workflow before stock updates or sequential invoice generation occur.',
    contribution: [
      'Built the full-stack architecture connecting a Python/FastAPI backend with a React.js + TypeScript frontend.',
      'Implemented inventory, customer management, operational dashboard views, and order approval workflows.',
      'Integrated sequential invoicing with automated PDF generation and transaction-safe stock updates on PostgreSQL.',
      'Configured multi-tenant real-time synchronization through Supabase and human-approved AI order intake via Google Gemini.',
    ],
    techStack: ['Python', 'FastAPI', 'React.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Google Gemini'],
    techRationale: [
      { name: 'FastAPI', reason: 'Typed REST API layer in Python suited for validation-heavy operational workflows and Gemini integration.' },
      { name: 'React.js + TypeScript', reason: 'Structured, type-safe frontend for dashboards, order intake review, and approval states.' },
      { name: 'PostgreSQL + Supabase', reason: 'Relational integrity for transaction-safe stock operations paired with multi-tenant real-time sync.' },
      { name: 'Google Gemini', reason: 'Assists with interpreting incoming order information before handing off to human verification.' },
    ],
    features: [
      'Inventory and customer management with operational dashboard',
      'Order approval workflows with human-in-the-loop AI intake',
      'Sequential invoicing with automated PDF generation',
      'Transaction-safe stock operations on PostgreSQL',
      'Multi-tenant real-time synchronization via Supabase',
    ],
    challenges: [
      {
        challenge: 'Keeping stock quantities reliable during concurrent order operations.',
        solution: 'Relied on transaction-safe stock operations inside PostgreSQL rather than client-side calculations.',
      },
      {
        challenge: 'Using generative AI for order intake without risking unverified database writes.',
        solution: 'Inserted an explicit human approval gate between Gemini-assisted intake parsing and order/invoice commitment.',
      },
      {
        challenge: 'Maintaining consistent numbering and multi-tenant visibility.',
        solution: 'Combined sequential PDF invoice generation with Supabase multi-tenant real-time synchronization.',
      },
    ],
    outcomes: [
      'Deployed live at orqestra7.vercel.app.',
      'Unifies inventory, customer records, order approvals, AI-assisted intake, and PDF invoicing in one platform.',
      'Quantitative usage counts, revenue figures, and repository link are not publicly listed here.',
    ],
    highlights: [
      { value: 'LIVE', label: 'Deployed Platform' },
      { value: 'MULTI-TENANT', label: 'Real-Time Sync' },
      { value: 'HITL', label: 'Human-Approved AI' },
    ],
    architectureFlow: [
      { label: 'Order Intake', sub: 'Raw Input', accent: 'neutral' },
      { label: 'Google Gemini', sub: 'Assisted Parse', accent: 'signal' },
      { label: 'Human Gate', sub: 'Approval Flow', accent: 'sage' },
      { label: 'FastAPI + PG', sub: 'Safe Stock Tx', accent: 'neutral' },
      { label: 'PDF Invoice', sub: 'Sequential', accent: 'sage' },
    ],
    architectureCaption: 'Architectural schematic · Order intake through human-approved PostgreSQL commit and sequential PDF invoicing.',
    liveUrl: 'https://orqestra7.vercel.app/',
    plateVariant: 'orqestra',
    layout: 'media-left',
    imageAspect: 'wide',
  },
  {
    id: 'motionbeast-ultra',
    slug: 'motionbeast-ultra',
    index: '02',
    title: 'MotionBeast Ultra',
    category: 'Media Systems Engineering',
    subtitle: 'Full-Stack Video Editor',
    summary:
      'A full-stack video editing suite driven by Flask, FFmpeg, NumPy, and WebSockets — featuring a 14-track timeline, 130 effects, keyframe editing, auto-captions, and live audio meters.',
    overview:
      'Engineered for responsive, multi-track browser video editing backed by a Python media engine. MotionBeast Ultra exposes 57 REST API endpoints alongside real-time WebSocket synchronization for playhead state and audio metering, backed by a 119-test automated verification suite and containerized with Docker.',
    problem:
      'Coordinating multi-track timeline editing, keyframed visual effects, captions, live audio metering, and real media rendering inside a web-based workflow requires tight synchronization between the UI and a heavy media-processing backend.',
    approach:
      'Separated interactive timeline control in React.js from a dedicated Python/Flask processing backend powered by FFmpeg and NumPy. Standard operations run across 57 REST API endpoints while time-sensitive playhead synchronization and live audio meters stream over WebSockets — packaged cleanly inside Docker and verified by a 119-test automated suite.',
    contribution: [
      'Built the Flask backend exposing 57 REST API endpoints integrating FFmpeg and NumPy for media processing and effects.',
      'Developed the React.js multi-track editing interface supporting a 14-track timeline, keyframe editing, and 130 effects.',
      'Implemented WebSocket channels for live playhead synchronization and real-time audio meters alongside auto-captions support.',
      'Containerized the system with Docker and maintained a 119-test automated verification suite.',
    ],
    techStack: ['Python', 'Flask', 'FFmpeg', 'NumPy', 'React.js', 'WebSockets', 'Docker'],
    techRationale: [
      { name: 'Flask', reason: 'Lightweight Python web layer providing structured control over 57 media-processing REST endpoints.' },
      { name: 'FFmpeg + NumPy', reason: 'Core video/audio processing and numerical operations supporting 130 effects and auto-caption pipelines.' },
      { name: 'React.js', reason: 'Component-driven UI suited for complex 14-track timeline state and keyframe controls.' },
      { name: 'WebSockets', reason: 'Low-latency bidirectional updates for live audio meters and synchronized playhead feedback.' },
      { name: 'Docker', reason: 'Consistent packaging for Python, native FFmpeg dependencies, and reproducible testing.' },
    ],
    features: [
      '14-track timeline with synchronized playhead state',
      '130 effects with keyframe editing support',
      'Auto-captions workflow and live audio level meters',
      '57 REST API endpoints powered by Flask, FFmpeg & NumPy',
      'Containerized runtime with Docker and 119-test automated suite',
    ],
    challenges: [
      {
        challenge: 'Keeping browser playhead state and audio meters responsive alongside backend media processing.',
        solution: 'Introduced WebSocket synchronization separately from the 57 REST endpoints so continuous playback telemetry does not rely on polling.',
      },
      {
        challenge: 'Maintaining confidence across a broad surface of 130 effects and 57 API endpoints.',
        solution: 'Backed the codebase with a 119-test automated suite and Docker containerization for reproducible environments.',
      },
    ],
    outcomes: [
      '57 REST API endpoints implemented across the Flask media backend.',
      '14-track timeline, 130 effects, keyframe editing, auto-captions, and live audio meters supported.',
      'Verified by a 119-test automated suite inside a Dockerized setup.',
      'Public repository URL and hosted demo link are not yet attached.',
    ],
    highlights: [
      { value: '57', label: 'REST Endpoints' },
      { value: '14', label: 'Timeline Tracks' },
      { value: '130', label: 'Video Effects' },
      { value: '119', label: 'Automated Tests' },
    ],
    architectureFlow: [
      { label: 'React Timeline', sub: '14 Tracks + KF', accent: 'neutral' },
      { label: 'WebSockets', sub: 'Playhead & Meters', accent: 'signal' },
      { label: 'Flask API', sub: '57 Endpoints', accent: 'neutral' },
      { label: 'FFmpeg + NumPy', sub: '130 Effects', accent: 'sage' },
      { label: 'Docker', sub: '119 Tests', accent: 'neutral' },
    ],
    architectureCaption: 'Architectural schematic · Multi-track React timeline, WebSocket telemetry, Flask API surface, and FFmpeg/NumPy engine.',
    plateVariant: 'motionbeast',
    layout: 'media-right',
    imageAspect: 'wide',
  },
  {
    id: 'vbcua',
    slug: 'vbcua',
    index: '03',
    title: 'VBCUA',
    category: 'Applied AI & Speech NLP',
    subtitle: 'Voice-Based Concept Understanding Analyser',
    summary:
      'An AI evaluation pipeline combining Whisper transcription, Sentence Transformers semantic scoring, acoustic delivery analysis, JWT auth, Gemini feedback, and automated PDF reports.',
    overview:
      'VBCUA evaluates spoken explanations across both conceptual accuracy and vocal delivery. Audio is transcribed with OpenAI Whisper, assessed semantically using Sentence Transformers, analyzed for delivery signals via Librosa, NLTK, and VADER, weighted into a transparent score, enriched with Google Gemini feedback, and exported as an authenticated PDF report.',
    problem:
      'Evaluating spoken explanations manually is slow and inconsistent — assessing only exact keywords misses genuine conceptual understanding, while ignoring speech delivery loses important communication signals.',
    approach:
      'Combined speech transcription, semantic similarity, linguistic/acoustic analysis, and structured scoring inside a multi-stage FastAPI + Streamlit pipeline. Scores are weighted transparently across dimensions, paired with contextual Google Gemini feedback, persisted in SQLite behind JWT authentication, and exported as automated PDF reports.',
    contribution: [
      'Designed the end-to-end speech evaluation pipeline linking OpenAI Whisper, Sentence Transformers, Librosa, NLTK, and VADER.',
      'Implemented weighted scoring logic alongside Google Gemini feedback generation.',
      'Built FastAPI endpoints with JWT authentication, SQLite persistence, and automated PDF report generation.',
      'Created the interactive evaluation interface using Streamlit.',
    ],
    techStack: [
      'Python',
      'FastAPI',
      'Streamlit',
      'OpenAI Whisper',
      'Sentence Transformers',
      'Google Gemini',
      'Librosa',
      'NLTK',
      'VADER',
      'SQLite',
    ],
    techRationale: [
      { name: 'OpenAI Whisper', reason: 'Converts spoken audio explanations into text transcripts for downstream NLP evaluation.' },
      { name: 'Sentence Transformers', reason: 'Evaluates semantic meaning rather than relying solely on brittle keyword matching.' },
      { name: 'Librosa, NLTK & VADER', reason: 'Extracts acoustic delivery features alongside linguistic and sentiment signals.' },
      { name: 'Google Gemini', reason: 'Generates structured, readable feedback grounded in the analysis results.' },
      { name: 'FastAPI + JWT + SQLite', reason: 'Secures evaluation access, persists structured results locally, and orchestrates PDF report output.' },
      { name: 'Streamlit', reason: 'Provides a focused interactive interface for submitting audio and inspecting evaluation output.' },
    ],
    features: [
      'Speech-to-text transcription using OpenAI Whisper',
      'Semantic concept evaluation via Sentence Transformers',
      'Acoustic & linguistic delivery analysis (Librosa, NLTK, VADER)',
      'Weighted scoring engine with Google Gemini AI feedback',
      'JWT authentication, SQLite storage, and automated PDF reports',
    ],
    challenges: [
      {
        challenge: 'Balancing conceptual correctness against vocal delivery signals inside a single evaluation.',
        solution: 'Decomposed the pipeline into distinct transcription, semantic similarity, and delivery modules combined via weighted scoring.',
      },
      {
        challenge: 'Turning raw model outputs into actionable, shareable assessments.',
        solution: 'Added Google Gemini feedback synthesis and automated PDF report generation protected by JWT authentication.',
      },
    ],
    outcomes: [
      'Complete multi-stage evaluation pipeline spanning transcription, semantic analysis, delivery scoring, AI feedback, and PDF reporting.',
      'Authenticated backend workflow with JWT and SQLite storage.',
      'Repository URL, live deployment link, and benchmark accuracy figures are not yet attached.',
    ],
    highlights: [
      { value: 'STT', label: 'OpenAI Whisper' },
      { value: 'NLP', label: 'Semantic Scoring' },
      { value: 'JWT', label: 'Auth + PDF Report' },
    ],
    architectureFlow: [
      { label: 'Voice Input', sub: 'Audio Capture', accent: 'neutral' },
      { label: 'Whisper STT', sub: 'Transcription', accent: 'signal' },
      { label: 'Transformers', sub: 'Semantic + Librosa', accent: 'sage' },
      { label: 'Weighted Score', sub: 'Gemini Feedback', accent: 'signal' },
      { label: 'PDF Report', sub: 'JWT + SQLite', accent: 'neutral' },
    ],
    architectureCaption: 'Architectural schematic · Spoken audio through Whisper STT, semantic/acoustic analysis, weighted scoring, and PDF export.',
    plateVariant: 'vbcua',
    layout: 'media-left',
    imageAspect: 'wide',
  },
  {
    id: 'notx-connect',
    slug: 'notx-connect',
    index: '04',
    title: 'NOTX Connect',
    category: 'Campus PWA Ecosystem',
    subtitle: 'CSE (AI & ML) Department Ecosystem',
    summary:
      'A progressive web ecosystem connecting the CSE (AI & ML) department with event registration, QR ticketing, notices, galleries, certificate verification, directory, and real-time messaging.',
    overview:
      'Built as an installable PWA on React 19, TypeScript, Vite, and Firebase/Firestore, NOTX Connect consolidates department operations and student interaction into one fast platform — pairing QR-based event entry and certificate verification with media galleries via Cloudinary and real-time messaging.',
    problem:
      'Academic department activity — event registrations, attendance passes, notices, galleries, certificate verification, directories, and announcements — typically scatters across chat groups and standalone forms.',
    approach:
      'Built an installable Progressive Web App unifying department modules on React 19, TypeScript, Vite, and Tailwind CSS. Firestore powers real-time messaging and structured sync, Cloudinary handles media galleries, and QR workflows streamline event ticketing and certificate verification.',
    contribution: [
      'Engineered the installable PWA frontend using React 19, TypeScript, Vite, and Tailwind CSS.',
      'Integrated Firebase and Firestore for real-time messaging, notices, directory data, and event registration records.',
      'Implemented QR ticketing and certificate verification workflows alongside Cloudinary-backed galleries.',
      'Configured deployment pipeline targeting Vercel hosting.',
    ],
    techStack: ['React 19', 'TypeScript', 'Vite', 'Tailwind CSS', 'Firebase', 'Firestore', 'Cloudinary', 'PWA', 'Vercel'],
    techRationale: [
      { name: 'React 19 + TypeScript + Vite', reason: 'Fast build tooling and strongly typed modular components across seven department workflows.' },
      { name: 'Tailwind CSS', reason: 'Consistent responsive styling across mobile and desktop screen sizes.' },
      { name: 'Firebase + Firestore', reason: 'Real-time data sync and messaging without maintaining a separate custom socket server.' },
      { name: 'Cloudinary', reason: 'Offloads media storage and delivery for department event galleries.' },
      { name: 'PWA + Vercel', reason: 'Installable mobile-friendly access paired with straightforward edge hosting.' },
    ],
    features: [
      'Event registration with QR ticketing workflow',
      'Department notices and Cloudinary-backed galleries',
      'Certificate verification and member directory',
      'Real-time messaging powered by Firestore',
      'Installable Progressive Web App deployed on Vercel',
    ],
    challenges: [
      {
        challenge: 'Keeping seven distinct department features fast and usable on mobile phones.',
        solution: 'Packaged the app as a responsive PWA on Vite with dedicated media handling via Cloudinary.',
      },
      {
        challenge: 'Supporting timely updates for notices and messaging without manual refreshes.',
        solution: 'Used Firestore real-time capabilities to keep notices and messaging synchronized across clients.',
      },
    ],
    outcomes: [
      'Unified department platform spanning event registration, QR ticketing, notices, galleries, certificate verification, directory, and real-time messaging.',
      'Public Vercel demo URL, repository link, and verified user counts are not yet attached.',
    ],
    highlights: [
      { value: 'PWA', label: 'Installable App' },
      { value: 'QR', label: 'Ticketing & Verify' },
      { value: 'REAL-TIME', label: 'Messaging' },
    ],
    architectureFlow: [
      { label: 'React 19 PWA', sub: 'Vite + Tailwind', accent: 'neutral' },
      { label: 'QR Layer', sub: 'Tickets & Certs', accent: 'signal' },
      { label: 'Firestore', sub: 'Real-Time Sync', accent: 'sage' },
      { label: 'Cloudinary', sub: 'Media Galleries', accent: 'neutral' },
      { label: 'Vercel', sub: 'Edge Hosting', accent: 'sage' },
    ],
    architectureCaption: 'Architectural schematic · Department PWA connecting QR workflows, real-time Firestore sync, and Cloudinary galleries.',
    plateVariant: 'notx',
    layout: 'media-right',
    imageAspect: 'portrait',
  },
  {
    id: 'ai-content-detection',
    slug: 'ai-content-detection',
    index: '05',
    title: 'AI Content Detection System',
    category: 'Applied AI Analysis',
    subtitle: 'Text & Image Analysis Pipeline',
    statusLabel: 'REPO DETAILS PENDING',
    summary:
      'A multi-modal analysis concept focused on structured text and image inspection workflows to evaluate content authenticity signals.',
    overview:
      'AI Content Detection System explores a unified pipeline for analyzing both textual and visual inputs. Its schematic illustrates the conceptual separation between text token analysis and image feature inspection before aggregating results. Detailed repository documentation, verified tech stack, model names, and links will be added once confirmed from source.',
    problem:
      'Evaluating whether digital text or images are authentic or machine-generated requires handling fundamentally different data modalities — linguistic signals for text and visual/structural patterns for images.',
    approach:
      'Structured conceptually as a dual-lane analysis pipeline separating text inspection and image inspection before converging into a structured evaluation output. Specific models, libraries, and thresholds are intentionally withheld here until verified directly from the project repository.',
    contribution: [
      'Project listed in Shaik Mahammad Aslam Hussain’s engineering portfolio.',
      'Exact implementation breakdown, model choices, and code contribution notes are pending repository verification.',
    ],
    techStack: [],
    techRationale: [],
    features: [
      'Text analysis pipeline stage (detailed specification pending)',
      'Image analysis pipeline stage (detailed specification pending)',
      'Unified evaluation output stage (detailed specification pending)',
    ],
    challenges: [],
    outcomes: [
      'Included as a dedicated case study so every project shares equal navigation and visual structure.',
      'Verified stack, accuracy metrics, screenshots, repository URL, and live demo link are currently unavailable and will not be invented.',
    ],
    architectureFlow: [
      { label: 'Content Input', sub: 'Text / Image', accent: 'neutral' },
      { label: 'Text Lane', sub: 'Analysis Stage', accent: 'sage' },
      { label: 'Image Lane', sub: 'Analysis Stage', accent: 'signal' },
      { label: 'Result Layer', sub: 'Pending Spec', accent: 'neutral' },
    ],
    architectureCaption: 'Conceptual pipeline schematic · High-level text and image analysis lanes (verified implementation details pending repository confirmation).',
    plateVariant: 'ai-detection',
    layout: 'media-left',
    imageAspect: 'wide',
    detailsPending: true,
    missingDetailsNote:
      'Verified technology stack, specific ML/vision models, implemented feature details, challenges, repository URL, and demo link have not yet been provided for this project.',
  },
  {
    id: 'kai-notes',
    slug: 'kai-notes',
    index: '06',
    title: 'KAI NOTES',
    category: 'AI Study Workflow',
    subtitle: 'AI Study-Note Generation & Learning Workflow',
    statusLabel: 'REPO DETAILS PENDING',
    summary:
      'An AI-assisted learning workflow designed around turning study material into structured, review-ready notes.',
    overview:
      'KAI NOTES centers on the workflow between raw learning inputs and structured study notes supported by AI-assisted synthesis. Its editorial plate illustrates the core intake → generation → structured note → review loop. Verified stack details, implemented features, repository link, and demo URL will be added once confirmed from source.',
    problem:
      'Students often spend significant time condensing lengthy reference material into clear, organized study notes suitable for focused revision and recall.',
    approach:
      'Framed conceptually as an AI-assisted note-generation and learning workflow connecting source input, structured summarization, organized study notes, and revision. Specific frameworks, APIs, and persistence layers are intentionally omitted until verified directly against the repository.',
    contribution: [
      'Project listed in Shaik Mahammad Aslam Hussain’s engineering portfolio.',
      'Exact implementation breakdown, prompt/AI design, and architecture notes are pending repository verification.',
    ],
    techStack: [],
    techRationale: [],
    features: [
      'AI study-note generation workflow (detailed specification pending)',
      'Structured note organization for learning and review (detailed specification pending)',
    ],
    challenges: [],
    outcomes: [
      'Included as a dedicated case study with its own bespoke schematic and route.',
      'Verified stack, metrics, screenshots, repository URL, and live demo link are currently unavailable and will not be invented.',
    ],
    architectureFlow: [
      { label: 'Study Input', sub: 'Source Material', accent: 'neutral' },
      { label: 'AI Synthesis', sub: 'Note Generation', accent: 'signal' },
      { label: 'Structured Notes', sub: 'Organized Output', accent: 'sage' },
      { label: 'Review Loop', sub: 'Learning Flow', accent: 'neutral' },
    ],
    architectureCaption: 'Conceptual workflow schematic · High-level AI study-note generation and learning flow (verified implementation details pending repository confirmation).',
    plateVariant: 'kai-notes',
    layout: 'media-right',
    imageAspect: 'wide',
    detailsPending: true,
    missingDetailsNote:
      'Verified technology stack, AI provider/model details, implemented feature list, challenges, repository URL, and demo link have not yet been provided for this project.',
  },
  {
    id: 'eduvault',
    slug: 'eduvault',
    index: '07',
    title: 'EduVault (EduNotes)',
    category: 'Educational Platforms',
    subtitle: 'Educational Resource Management & Distribution',
    statusLabel: 'REPO DETAILS PENDING',
    summary:
      'An educational resource management concept centered on organizing, vaulting, and distributing study materials clearly.',
    overview:
      'EduVault (EduNotes) addresses structured management and distribution of educational resources so learners can locate organized study material cleanly. Its schematic depicts the conceptual flow from resource ingestion through structured indexing to learner distribution. Verified technology stack, implemented features, repository link, and demo URL will be added once confirmed from source.',
    problem:
      'Academic notes and study resources frequently fragment across unindexed folders and messaging threads, making organized storage and reliable distribution difficult.',
    approach:
      'Conceptualized as a centralized resource vault separating structured ingestion, indexed categorization, and clean content distribution. Specific database, storage, authentication, and frontend choices are intentionally withheld until verified directly against the repository.',
    contribution: [
      'Project listed in Shaik Mahammad Aslam Hussain’s engineering portfolio.',
      'Exact implementation breakdown, storage architecture, and contribution details are pending repository verification.',
    ],
    techStack: [],
    techRationale: [],
    features: [
      'Educational resource management workflow (detailed specification pending)',
      'Structured content organization and distribution (detailed specification pending)',
    ],
    challenges: [],
    outcomes: [
      'Included as a dedicated case study completing all seven portfolio entries.',
      'Verified stack, metrics, screenshots, repository URL, and live demo link are currently unavailable and will not be invented.',
    ],
    architectureFlow: [
      { label: 'Resource Upload', sub: 'Study Material', accent: 'neutral' },
      { label: 'Structured Vault', sub: 'Categorization', accent: 'sage' },
      { label: 'Index & Access', sub: 'Resource Layer', accent: 'signal' },
      { label: 'Distribution', sub: 'Learner Delivery', accent: 'neutral' },
    ],
    architectureCaption: 'Conceptual system schematic · High-level educational resource management and distribution flow (verified implementation details pending repository confirmation).',
    plateVariant: 'eduvault',
    layout: 'media-left',
    imageAspect: 'wide',
    detailsPending: true,
    missingDetailsNote:
      'Verified technology stack, storage/auth architecture, implemented feature list, challenges, repository URL, and demo link have not yet been provided for this project.',
  },
];

export function getProjectBySlug(slug: string): ProjectCaseStudy | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

export function getNextProject(slug: string): ProjectCaseStudy {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(idx + 1) % PROJECTS.length];
}

export function getPrevProject(slug: string): ProjectCaseStudy {
  const idx = PROJECTS.findIndex((p) => p.slug === slug);
  return PROJECTS[(idx - 1 + PROJECTS.length) % PROJECTS.length];
}
