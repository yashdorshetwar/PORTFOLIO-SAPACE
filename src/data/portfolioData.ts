export const identity = {
  name: 'Yash Dorshetwar',
  email: 'yashdorshetwar83@gmail.com',
  linkedin: 'https://linkedin.com/in/yash-dorshetwar-55a983191',
  github: 'https://github.com/yashdorshetwar',
  resume: '/resume.pdf',
} as const;

export const intro = {
  lead: 'I build AI products and take them to production.',
  detail: 'AI Dev Engineer at Plan Notice in Tempe, Arizona. Open to full-time AI and machine learning roles.',
} as const;

export const planNotice = {
  title: 'Plan Notice',
  statement: 'My platform turns dense 401(k) notices into short narrated videos.',
  facts: [
    { figure: '8,000+', label: 'videos in two months' },
    { figure: '$2.50', label: 'per video, down from about $10' },
    { figure: '94%', label: 'fully accurate on 60+ real notices' },
  ],
  steps: [
    { name: 'Read', detail: 'AI agents pull out the facts', tool: 'LangGraph' },
    { name: 'Write', detail: 'They draft a plain script', tool: 'LangGraph' },
    { name: 'Narrate', detail: 'A natural voice reads it', tool: 'ElevenLabs' },
    { name: 'Render', detail: 'The video is built', tool: 'Temporal, FFmpeg' },
  ],
  note: 'I am the only engineer on it. The machine on the bridge above is a drawing of how it works.',
} as const;

export const projects = {
  dsync: {
    name: 'DsYnc',
    detail: 'A GPS companion that keeps a group together on the road.',
    tools: 'Python, WebSockets',
    url: 'https://dsyync.netlify.app/',
  },
  // AfterHours has no automatic matching yet: people browse and join groups themselves.
  afterhours: {
    name: 'AfterHours',
    detail: 'Find or start small local groups and meetups, and make real friends after work.',
    tools: 'Next.js, Prisma, PostgreSQL',
    url: 'https://afterrhours.netlify.app/',
    code: 'https://github.com/yashdorshetwar/Afterhours',
  },
  gradops: {
    name: 'GradOps',
    detail: 'A job board where an LLM scores how well each job suits a new graduate.',
    tools: 'Next.js, TypeScript, PostgreSQL, OpenAI API',
    code: 'https://github.com/yashdorshetwar/gradops',
  },
  counter: {
    name: 'CCTV People Counter',
    detail: 'Counts people entering and leaving in ordinary security footage, with a tracker I wrote myself.',
    tools: 'Python, YOLOv8, OpenCV',
    code: 'https://github.com/yashdorshetwar/face',
  },
  goods: {
    name: 'Goods Connect',
    detail: 'Matches suppliers with buyers. Won first place out of 25+ teams at an ASU hackathon.',
    tools: 'Python, Flask, scikit-learn',
  },
} as const;

export const years = [
  { year: '2026', title: 'AI Dev Engineer, Plan Notice', detail: 'May 2026 to now' },
  { year: '2026', title: 'M.S. Robotics and Autonomous Systems (AI)', detail: 'Arizona State University, 3.7 GPA' },
  { year: '2024', title: 'PR Director, Coalition of International Students', detail: 'Led events for 5,000+ ASU students, 2024 to 2025' },
  { year: '2023', title: 'B.Tech Artificial Intelligence', detail: 'G.H. Raisoni Institute of Engineering and Technology' },
  { year: '2022', title: 'Data Science Intern, Konverge.AI', detail: 'Improved prediction accuracy by 22%, Aug 2022 to Jul 2023' },
  { year: '2022', title: 'AI Intern, Technobase IT Solutions', detail: 'Deployed a chatbot handling 500+ questions a day, Aug to Nov 2022' },
];

export const about = {
  text: 'I like AI that people actually use. Away from the screen, I am usually on a trail with a camera.',
  skills: [
    { group: 'AI', items: 'LLM agents, RAG, LangGraph, LangChain, PyTorch, scikit-learn, computer vision' },
    { group: 'Backend', items: 'Python, FastAPI, PostgreSQL, Redis, Temporal, Docker, AWS, CI/CD' },
    { group: 'Frontend', items: 'TypeScript, React, Next.js' },
  ],
} as const;
