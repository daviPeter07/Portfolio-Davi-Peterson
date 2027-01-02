export const projectKinds = ['product', 'system', 'site', 'personal'] as const;

export type ProjectKind = (typeof projectKinds)[number];

export type Project = {
  id: string;
  kind: ProjectKind;
  image?: string;
  icon?: string;
  technologies: string[];
  demo?: string;
  code?: string;
  repositories?: { label: string; url: string }[];
  isPrivate?: boolean;
  inDevelopment?: boolean;
};

export const projects: Project[] = [
  {
    id: 'operis',
    kind: 'product',
    image: '/Operis-landingpage.jpg',
    technologies: ['PHP', 'Laravel 13', 'Inertia.js', 'React'],
    demo: 'https://www.dgcomputer.com.br/operis/',
  },
  {
    id: 'billingGateway',
    kind: 'system',
    icon: 'CreditCard',
    technologies: ['Go', 'PostgreSQL', 'RabbitMQ', 'Docker'],
    code: 'https://github.com/Syncforge-Company/gateway-golang',
  },
  {
    id: 'paymentCheckout',
    kind: 'system',
    icon: 'QrCode',
    technologies: ['TypeScript', 'Angular', 'Tailwind'],
    code: 'https://github.com/Syncforge-Company/checkout-angular',
  },
  {
    id: 'petzin',
    kind: 'system',
    image: '/Petzin-login.jpg',
    technologies: ['TypeScript', 'Next.js', 'NestJS', 'PostgreSQL', 'Prisma', 'Docker'],
    code: 'https://github.com/daviPeter07/Petzin',
  },
  {
    id: 'masterMind',
    kind: 'product',
    image: '/Mastermind-saas.png',
    technologies: ['Java', 'Vue.js', 'Spring Boot'],
    demo: 'https://mastermind-frontend-hyo7.onrender.com/',
  },
  {
    id: 'dgComputerSite',
    kind: 'site',
    image: '/Dgcomputer-landingpage.jpg',
    technologies: ['TypeScript', 'Angular', 'Tailwind'],
    demo: 'https://www.dgcomputer.com.br/',
    code: 'https://github.com/daviPeter07/dg-computer-lp',
  },
  {
    id: 'espacoDaVivi',
    kind: 'site',
    image: '/Espacodavivi-landingpage.jpg',
    technologies: ['TypeScript', 'Angular', 'Tailwind'],
    demo: 'https://espacodavivi.com.br/',
    code: 'https://github.com/daviPeter07/vivianeconde-lp',
  },
  {
    id: 'syncForge',
    kind: 'site',
    image: '/Syncforge-landingpage.jpg',
    technologies: ['TypeScript', 'Next.js', 'Tailwind'],
    demo: 'https://syncforge.app.br/',
  },
  {
    id: 'contaCloud',
    kind: 'product',
    image: '/Contacloud-landingpage.jpg',
    technologies: ['TypeScript', 'Next.js', 'PostgreSQL', 'Prisma', 'LangChain', 'LangGraph'],
    demo: 'https://contacloud.app/',
  },
  {
    id: 'residuum',
    kind: 'product',
    image: '/Resdiuum-landingpage.png',
    technologies: ['Python', 'React', 'Vite', 'Tailwind CSS', 'FastAPI'],
    demo: 'https://residuum-frontend-ten.vercel.app/',
  },
  {
    id: 'maucco',
    kind: 'site',
    image: '/Maucco-landingpage.jpg',
    technologies: ['Next.js', 'Tailwind'],
    demo: 'https://maucco.com.br/',
  },
  {
    id: 'leaf',
    kind: 'personal',
    image: '/Leaf-app.jpg',
    technologies: ['TypeScript', 'React Native', 'Expo', 'Zustand'],
    code: 'https://github.com/daviPeter07/leaf',
  },
  {
    id: 'quelyBlog',
    kind: 'personal',
    image: '/Quely-blog.jpg',
    technologies: ['TypeScript', 'Next.js', 'PostgreSQL', 'Prisma', 'Tailwind'],
    demo: 'https://quely-blog.vercel.app/',
    code: 'https://github.com/daviPeter07/alice-blog',
  },
  {
    id: 'daviPKit',
    kind: 'personal',
    icon: 'Terminal',
    technologies: ['Go', 'TypeScript', 'Cobra', 'Huh'],
    code: 'https://github.com/daviPeter07/daviPKit',
  },
/*   {
    id: 'mentorIA',
    kind: 'product',
    icon: 'Brain',
    technologies: ['TypeScript', 'Next.js', 'NestJS', 'Go', 'PostgreSQL', 'RabbitMQ', 'Redis'],
    repositories: [
      { label: 'Frontend', url: 'https://github.com/daviPeter07/Mentor.IA-Frontend' },
      { label: 'Backend', url: 'https://github.com/daviPeter07/Mentor.IA-Backend' },
      { label: 'Worker', url: 'https://github.com/daviPeter07/Mentor.IA-Worker' },
    ],
    inDevelopment: true,
  }, */
/*   {
    id: 'forgePath',
    kind: 'personal',
    icon: 'Terminal',
    technologies: ['Go', 'Bubble Tea', 'Bubbles', 'Lip Gloss', 'Cobra', 'Huh', 'Nerd Fonts'],
    code: 'https://github.com/daviPeter07/ForgePath',
  }, */
  /* {
    id: 'nexusSkills',
    kind: 'product',
    image: '/nexus-skill-web-image.png',
    technologies: ['TypeScript', 'Next.js', 'Tailwind', 'Firebase'],
    demo: 'https://skill.nxshub.com.br/',
  },
  {
    id: 'uape',
    kind: 'site',
    image: '/uape.png',
    technologies: [
      'TypeScript',
      'Next.js',
      'Cloudflare',
      'shadcn/ui',
      'Tailwind',
      'Lucide React',
      'i18n',
    ],
    demo: 'https://uape.us/',
  }, */
];

export function getProjectLink(project: Project): string | undefined {
  if (project.demo ?? project.code) return project.demo ?? project.code;
  return project.repositories?.map(({ label, url }) => `${label}: ${url}`).join(' ');
}
