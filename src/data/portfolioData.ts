export const identity = {
  name: 'Yash Dorshetwar',
  location: 'Tempe, Arizona',
  email: 'yashdorshetwar83@gmail.com',
  linkedin: 'https://linkedin.com/in/yash-dorshetwar-55a983191',
  github: 'https://github.com/yashdorshetwar',
  website: 'https://yashdorshetwar.netlify.app',
  role: 'AI Engineer · Applied ML & Data Science',
  availability: 'Open to full-time AI/ML & Data Science roles',
  education: [
    {
      degree: 'M.S. in Robotics & Autonomous Systems (Artificial Intelligence)',
      school: 'Arizona State University',
      location: 'Tempe, AZ',
      period: 'Aug 2024 to May 2026',
      gpa: '3.7 / 4.0',
      coursework: ['Machine Learning', 'Deep Learning', 'Artificial Intelligence', 'Data Processing at Scale', 'Robotic Systems'],
    },
    {
      degree: 'B.Tech in Artificial Intelligence',
      school: 'G.H. Raisoni Institute of Engineering and Technology',
      period: 'Aug 2019 to Jun 2023',
      gpa: '7.89 / 10',
    },
  ],
} as const;

export const home = {
  headline: 'Building Intelligent Systems That Learn, Adapt, and Scale',
  subheading: 'AI Engineer at Plan Notice · Applied ML & Data Science · M.S. AI @ Arizona State University',
  intro: 'I design and ship production AI: GenAI pipelines, ML systems, and full stack products. Currently the sole engineer behind a self hosted platform that turns dense compliance documents into narrated explainer videos.',
  cta: 'Get in touch',
} as const;

export const about = {
  paragraphs: [
    'I\'m an AI Engineer focused on taking machine learning systems from prototype to production. Today I\'m the sole engineer building a self hosted GenAI platform at Plan Notice that turns dense 401(k) compliance notices into narrated explainer videos, owning the full stack from PDF ingestion to automated rendering.',
    'Before that I worked across the data science stack: customer analytics pipelines, segmentation models, and production NLP chatbots during internships at Konverge.AI and Technobase. I completed my M.S. in Robotics & Autonomous Systems (AI) at Arizona State University in May 2026.',
    'I care about systems that are robust, measurable, and actually used. I\'ve also led large student organizations and run events at scale, which shapes how I think about ownership and impact beyond code.',
  ],
} as const;

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string[];
  tech?: string[];
}

export const experience: Experience[] = [
  {
    id: 'plan-notice',
    role: 'AI Engineer',
    company: 'Plan Notice',
    period: 'May 2026 to Present',
    bullets: [
      'Replaced manual video recording by building and deploying, as the sole engineer, a self hosted AI platform that turned dense 401(k) compliance notices into 8,000+ narrated explainer videos in 2 months, at ~3 minutes and ~$2.50 per video (down from ~$10).',
      'Engineered a multi-agent LangGraph pipeline for fact extraction, scriptwriting, and ElevenLabs narration with source traceability, validated with the team on 60+ real notices at ~94% fully accurate.',
      'Hardened durable Temporal workflows by diagnosing and fixing a duplicate orchestrator race condition, making long running renders safe to retry.',
      'Shipped two outputs from one pipeline: MP4 videos with configurable avatars, and an audio synced Next.js presentation player with subtitles.',
    ],
    tech: ['LangGraph', 'FastAPI', 'Temporal', 'Python', 'FFmpeg', 'PostgreSQL', 'Redis', 'MinIO', 'Next.js', 'ElevenLabs'],
  },
  {
    id: 'konverge',
    role: 'Data Science Intern',
    company: 'Konverge.AI',
    period: 'Aug 2022 to Jul 2023',
    bullets: [
      'Engineered an end to end customer analytics pipeline over 10,000+ consumer profiles, improving predictive model accuracy 22% with ensemble methods (Random Forest, XGBoost).',
      'Built a K-means segmentation model (5 distinct segments) that lifted conversion 15% and helped optimize $500K in annual marketing spend.',
      'Automated ETL across 50K+ daily records for 65% less preprocessing time, and built Tableau dashboards surfacing $200K in revenue optimization opportunities.',
    ],
    tech: ['Python', 'scikit-learn', 'XGBoost', 'K-means', 'ETL', 'Tableau'],
  },
  {
    id: 'technobase',
    role: 'Artificial Intelligence Intern',
    company: 'Technobase IT Solutions',
    period: 'Jun 2022 to Aug 2022',
    bullets: [
      'Designed an NLP chatbot using intent classification across 200+ workflows, reaching 88% accuracy and cutting response times 35%.',
      'Deployed a production chatbot handling 500+ daily queries at a 92% autonomous resolution rate, eliminating ~15 manual hours/week and improving customer satisfaction 28%.',
    ],
    tech: ['NLP', 'Intent Classification', 'Python'],
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['Python', 'SQL', 'TypeScript', 'JavaScript', 'R'] },
  { group: 'Generative AI & LLMs', items: ['LLMs', 'RAG', 'Embeddings', 'Vector Databases', 'Semantic Search', 'Prompt Engineering', 'Multi-Agent Workflows', 'LangChain', 'LangGraph', 'Anthropic Claude API', 'Document Parsing', 'Text to Speech'] },
  { group: 'Machine Learning & AI', items: ['scikit-learn', 'TensorFlow', 'PyTorch', 'Keras', 'XGBoost', 'Random Forest', 'CNN', 'RNN', 'LSTM', 'Transfer Learning'] },
  { group: 'Data Science', items: ['Pandas', 'NumPy', 'OpenCV', 'YOLOv8', 'Data Wrangling', 'Feature Engineering', 'A/B Testing', 'Statistical Analysis'] },
  { group: 'Frontend & Media', items: ['Next.js', 'React', 'FFmpeg'] },
  { group: 'MLOps & Tools', items: ['FastAPI', 'Docker', 'Git', 'Flask', 'Temporal', 'SQLAlchemy', 'Pydantic', 'Alembic', 'AWS (S3) / MinIO', 'Redis', 'ETL Pipelines', 'CI/CD', 'pytest'] },
  { group: 'Visualization & Databases', items: ['Tableau', 'Matplotlib', 'Seaborn', 'Power BI', 'MySQL', 'PostgreSQL'] },
];

export interface CaseStudy {
  id: string;
  title: string;
  problem: string;
  approach: string;
  tech: string[];
  impact: string;
  link?: string;
  linkLabel?: string;
}

export const projectsCaseStudies: CaseStudy[] = [
  {
    id: 'gradops',
    title: 'GradOps: AI Job Board for New Grads',
    problem: 'Recent graduates need roles open to 0 to 2 years of experience, not listings meant for senior hires.',
    approach: 'Built an ingestion pipeline (Adzuna and Greenhouse) and an LLM classifier that scores each job 0 to 100 for recent grad fit, with reasons, using schema validated structured output and cached scores.',
    tech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Prisma', 'OpenAI API', 'Zod'],
    impact: 'Low fit listings are hidden, so graduates only see roles that suit them.',
    link: 'https://github.com/yashdorshetwar/gradops',
    linkLabel: 'View code',
  },
  {
    id: 'cctv-people-counter',
    title: 'Real-Time CCTV People Counter',
    problem: 'Counting people entering and leaving a space from ordinary CCTV footage.',
    approach: 'Combined YOLOv8 person detection with a custom IoU and centroid multi-object tracker, and hysteresis based entry and exit counting.',
    tech: ['Python', 'YOLOv8', 'OpenCV'],
    impact: 'Logs analytics for every frame. Tested on VIRAT surveillance video.',
    link: 'https://github.com/yashdorshetwar/face',
    linkLabel: 'View code',
  },
  {
    id: 'goods-connect',
    title: 'Goods Connect: Smart B2B Platform',
    problem: 'Suppliers and buyers needed faster, smarter matching and inventory optimization, built under hackathon time pressure.',
    approach: 'Architected a supplier matching and inventory optimization system using machine learning matching logic served through a Flask API, with a clear UX.',
    tech: ['Machine Learning', 'Flask', 'APIs', 'Matching Algorithms'],
    impact: 'Won 1st place out of 25+ teams at the PI Academy Hackathon, ASU.',
  },
  {
    id: 'ai-edu',
    title: 'AI-EDU: Intelligent Education Assistant',
    problem: 'Students needed personalized study paths instead of one size fits all course material.',
    approach: 'Designed an AI driven personalized learning platform using NLP and recommendation systems to generate adaptive study paths.',
    tech: ['NLP', 'Recommendation Systems', 'Python'],
    impact: 'Served 300+ students with an 85% engagement rate.',
  },
  {
    id: 'mental-health-monitoring',
    title: 'Mental Health Monitoring System',
    problem: 'Early, low friction detection of mental wellness signals from behavioral and textual data.',
    approach: 'LSTM based sequence modeling with careful feature engineering and ethical safeguards built in.',
    tech: ['LSTM', 'NLP', 'PyTorch', 'Python'],
    impact: '89% F1 on validation, a framework for low friction monitoring.',
  },
];

export const productApp = {
  title: 'DsYnc: AI-Driven GPS Companion',
  tagline: 'Proof that I ship real products, not just models.',
  url: 'https://dsyync.netlify.app/',
  github: 'https://github.com/yashdorshetwar/dsync',
  points: [
    'Real time group navigation with live location sync over WebSockets.',
    'Predictive ETA modeling so groups can coordinate while on the move.',
    'Full stack build with end to end ownership and cloud deployment.',
  ],
} as const;

export const afterHoursApp = {
  title: 'AfterHours: Social Connection Platform',
  description:
    'AfterHours rethinks how people make friends as adults. A full stack web app that matches people into small, consistent weekly groups by city and availability, with user accounts, group matching, and event hosting. No feeds, no performance, just real connection.',
  url: 'https://afterrhours.netlify.app/',
  github: 'https://github.com/yashdorshetwar/Afterhours',
} as const;


export const research = {
  interests: [
    'Generative AI & LLM systems',
    'Applied ML & data driven products',
    'NLP & human centered AI',
    'AI for social good',
  ],
  current: 'Applied work at the intersection of GenAI and production systems: robust, scalable pipelines that turn unstructured data into usable output under real world constraints.',
} as const;

export interface LeadershipItem {
  role: string;
  org: string;
  period: string;
  detail: string;
}

export const leadership = {
  summary: 'Beyond engineering, I\'ve led large student organizations, managed teams, and run events at scale, experience that shapes how I think about leadership, systems, and impact.',
  items: [
    {
      role: 'PR Director, Coalition of International Students',
      org: 'Arizona State University',
      period: '2023 to 2024',
      detail: 'Orchestrated 8+ large scale events for 5,000+ students (60% participation) and led 15+ volunteers on a $50K budget.',
    },
    {
      role: 'Peer Admission Representative',
      org: 'Arizona State University',
      period: 'Apr 2025 to May 2026',
      detail: 'Ran 50+ outreach sessions for 1,000+ prospective students using Salesforce CRM and Stova.',
    },
    {
      role: 'Invited Representative, International Student Graduation',
      org: 'Arizona State University',
      period: 'May 2025',
      detail: 'Selected among 5,000+ students to share the stage with the Vice President of ASU.',
    },
  ] as LeadershipItem[],
} as const;

export const odyssey = {
  title: 'Odyssey, Beyond Code & Algorithms',
  intro: 'Engineering is how I build systems. Exploration is how I build perspective.',
  paragraphs: [
    'I\'m drawn to nature, wildlife, and open landscapes, hiking trails, observing animals, and capturing moments through photography. These experiences shape how I think about patience, patterns, and systems.',
    'Music is another constant. I gravitate toward R&B, rhythm, emotion, storytelling, often playing during late night coding sessions or long reflective walks.',
  ],
  closing: 'Odyssey represents movement: between technology and nature, between logic and emotion, between structure and creativity.',
  // Alternate: me, scenic, me, scenic, me, scenic, me, scenic
  images: [
    '/odyssey/odyssey-5.png',  // me
    '/odyssey/odyssey-1.png',  // scenic
    '/odyssey/odyssey-6.png',  // me
    '/odyssey/odyssey-2.png',  // scenic
    '/odyssey/odyssey-7.png',  // me
    '/odyssey/odyssey-3.png',  // scenic
    '/odyssey/odyssey-8.png',  // me
    '/odyssey/odyssey-4.png',  // scenic
  ],
} as const;

export const contact = {
  headline: 'Let\'s build something meaningful together.',
  email: identity.email,
  linkedin: identity.linkedin,
  github: identity.github,
  /** Path to resume PDF in public folder (e.g. /resume.pdf) */
  resumePdf: '/resume.pdf',
} as const;
