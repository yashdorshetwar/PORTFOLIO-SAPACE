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

export const currentRole = {
  company: 'Plan Notice',
  role: 'AI Dev Engineer',
  period: 'May 2026 to now',
  statement: 'I built a platform that turns dense 401(k) notices into short narrated videos.',
  detail:
    'It made more than 8,000 videos in two months, at about $2.50 each instead of about $10. I am the only engineer on it, from the LangGraph agents to the rendering.',
} as const;

export const earlierRoles = [
  {
    company: 'Konverge.AI',
    role: 'Data Science Intern',
    period: 'Aug 2022 to Jul 2023',
    detail: 'Improved prediction accuracy by 22% across 10,000+ customer profiles.',
  },
  {
    company: 'Technobase IT Solutions',
    role: 'AI Intern',
    period: 'Aug to Nov 2022',
    detail: 'Deployed a chatbot that answered 500+ questions a day.',
  },
];

export const featuredProjects = [
  {
    id: 'dsync',
    name: 'DsYnc',
    detail: 'A GPS companion that keeps a group together on the road, with live locations and arrival times.',
    url: 'https://dsyync.netlify.app/',
    code: 'https://github.com/yashdorshetwar/dsync',
  },
  {
    id: 'afterhours',
    name: 'AfterHours',
    detail: 'Matches adults into small weekly groups by city and free time, so they can make real friends.',
    url: 'https://afterrhours.netlify.app/',
    code: 'https://github.com/yashdorshetwar/Afterhours',
  },
] as const;

export const moreProjects: { name: string; detail: string; code?: string }[] = [
  {
    name: 'GradOps',
    detail: 'A job board that uses an LLM to score how well each job suits a new graduate.',
    code: 'https://github.com/yashdorshetwar/gradops',
  },
  {
    name: 'CCTV People Counter',
    detail: 'Counts people entering and leaving in ordinary security footage, using YOLOv8.',
    code: 'https://github.com/yashdorshetwar/face',
  },
  {
    name: 'Goods Connect',
    detail: 'Matches suppliers with buyers. Won first place out of 25+ teams at an ASU hackathon.',
  },
];

export const about = {
  text: 'I like AI that people actually use. At ASU I also led events for 5,000+ students. Away from the screen, I am usually on a trail with a camera.',
  education: [
    { degree: 'M.S. Robotics and Autonomous Systems (AI)', school: 'Arizona State University, 2026' },
    { degree: 'B.Tech Artificial Intelligence', school: 'G.H. Raisoni Institute, 2023' },
  ],
  tools: 'Python, TypeScript, LangGraph, RAG, PyTorch, FastAPI, Temporal, PostgreSQL, Next.js, Docker, AWS',
} as const;
