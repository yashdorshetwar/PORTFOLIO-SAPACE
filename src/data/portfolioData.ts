export const identity = {
  name: 'Yash Dorshetwar',
  location: 'Tempe, Arizona',
  email: 'yashdorshetwar83@gmail.com',
  linkedin: 'https://linkedin.com/in/yash-dorshetwar-55a983191',
  github: 'https://github.com/yashdorshetwar',
  resume: '/resume.pdf',
} as const;

export const hero = {
  headline: 'I build AI products and take them to production.',
  intro: 'AI Dev Engineer at Plan Notice, based in Tempe, Arizona. Open to full-time AI and machine learning roles.',
} as const;

/** The only text on the second page. The questions and answers are in AdventureScene. */
export const solve = { headline: 'Bring me a problem. I will solve it with AI.' } as const;

/** The strongest facts, shown right after it. All of them are on the resume. */
export const proof = [
  { figure: '8,000+', label: 'videos made in two months by the AI platform I built alone at Plan Notice' },
  { figure: '1st place', label: 'out of 25+ teams at the PI Academy Hackathon, Arizona State University' },
  { figure: 'M.S. in AI', label: 'and robotics from Arizona State University, with a 3.7 GPA' },
];

export const currentRole = {
  company: 'Plan Notice',
  role: 'AI Dev Engineer',
  period: 'May 2026 to now',
  statement: 'I built a platform that turns dense 401(k) notices into short narrated videos.',
  detail:
    'Each video now costs about $2.50 instead of about $10. I am the only engineer on it, from the AI agents to the finished video.',
  steps: [
    { name: 'Read', detail: 'AI agents pull the facts from the notice and keep a link to the source.', tool: 'LangGraph' },
    { name: 'Write', detail: 'They turn those facts into a script in plain language.', tool: 'LangGraph' },
    { name: 'Narrate', detail: 'A natural voice reads the script.', tool: 'ElevenLabs' },
    { name: 'Render', detail: 'The video is built, and a failed render can safely run again.', tool: 'Temporal, FFmpeg' },
  ],
  result: 'The team checked 60+ real notices, and about 94% came out fully accurate.',
} as const;

export const earlierRoles = [
  {
    company: 'Konverge.AI',
    role: 'Data Science Intern',
    period: 'Aug 2022 to Jul 2023',
    detail: 'Improved prediction accuracy by 22% on 10,000+ customer profiles, and cut data preparation time by 65%.',
  },
  {
    company: 'Technobase IT Solutions',
    role: 'AI Intern',
    period: 'Aug to Nov 2022',
    detail: 'Deployed a chatbot that handled 500+ questions a day and cut response times by 35%.',
  },
];

export const featuredProjects = [
  {
    id: 'dsync',
    name: 'DsYnc',
    detail: 'A GPS companion that keeps a group together on the road, with live locations and arrival times.',
    tools: 'Python, WebSockets',
    url: 'https://dsyync.netlify.app/',
    code: 'https://github.com/yashdorshetwar/dsync',
  },
  {
    id: 'afterhours',
    name: 'AfterHours',
    detail: 'Find or start small local groups and meetups, and make real friends after work.',
    tools: 'Next.js, Prisma, PostgreSQL',
    url: 'https://afterrhours.netlify.app/',
    code: 'https://github.com/yashdorshetwar/Afterhours',
  },
] as const;

export const moreProjects: { name: string; detail: string; tools: string; code?: string }[] = [
  {
    name: 'GradOps',
    detail: 'A job board that uses an LLM to score how well each job suits a new graduate, and gives its reasons.',
    tools: 'Next.js, TypeScript, PostgreSQL, OpenAI API',
    code: 'https://github.com/yashdorshetwar/gradops',
  },
  {
    name: 'CCTV People Counter',
    detail: 'Counts people entering and leaving in ordinary security footage, with a tracker I wrote myself.',
    tools: 'Python, YOLOv8, OpenCV',
    code: 'https://github.com/yashdorshetwar/face',
  },
  {
    name: 'Goods Connect',
    detail: 'Matches suppliers with buyers. Won first place out of 25+ teams at an ASU hackathon.',
    tools: 'Python, Flask, scikit-learn',
  },
];

export const about = {
  text: 'I like AI that people actually use. At ASU I also led events for 5,000+ students. Away from the screen, I am usually on a trail with a camera.',
  education: [
    { degree: 'M.S. Robotics and Autonomous Systems (AI)', school: 'Arizona State University, 2026' },
    { degree: 'B.Tech Artificial Intelligence', school: 'G.H. Raisoni Institute, 2023' },
  ],
  skills: [
    { group: 'AI', items: 'LLM agents, RAG, LangGraph, LangChain, PyTorch, scikit-learn, computer vision' },
    { group: 'Backend', items: 'Python, FastAPI, PostgreSQL, Redis, Temporal, Docker, AWS, CI/CD' },
    { group: 'Frontend', items: 'TypeScript, React, Next.js' },
  ],
} as const;
