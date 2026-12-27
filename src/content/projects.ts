export type SceneName = 'kiyoo' | 'docs' | 'trina' | 'pages' | 'badges' | 'stamp';

export interface Project {
  slug: string;
  name: string;
  /** Who it was for, shown next to the name. */
  label: string;
  description: string;
  idea: string;
  tags: string[];
  url: string;
  /** Only on the four case studies, the projects with a 3D object. Every project has its own page in src/pages/work/<slug>.astro. */
  study?: {
    scene: SceneName;
    /** Page colour behind the object: black, light grey, or half and half. */
    ground: 'dark' | 'light' | 'split';
    problem: string;
    solution: string;
    /** One proof number. Left out when there is no honest one. */
    value?: string;
    proof?: string;
    /** One line for lists. */
    hook: string;
    /** The object's own colour, used for screenshots and results, with a text colour that reads on it. */
    tint: string;
    ink: string;
  };
}

export const projects: Project[] = [
  {
    slug: 'kiyoo', name: 'Kiyoo', label: 'Client, online shop',
    description: 'Bank emails, Shopee orders and tailor logs, turned into one AI-powered back office. Net ROAS 4.82 across 1,083 orders.',
    idea: 'A back office for an online shop. AI agents log every payment from Gmail, work out real profit from the shop’s own orders, and keep track of tailor production.',
    tags: ['Next.js', 'Supabase', 'Gmail API', 'Cloudinary'],
    url: 'https://kiyoo.id',
    study: {
      scene: 'kiyoo', ground: 'dark',
      problem: 'The ads looked profitable. Nobody could prove it.',
      solution: 'Now every order shows its real profit.',
      value: '4.82', proof: 'real return on ads, across 1,083 orders',
      hook: 'An AI back office for an online shop: payments logged from Gmail, real profit on every Shopee order.',
      tint: '#cdb5f3', ink: '#2b1030',
    },
  },
  {
    slug: 'opencraft-docs', name: 'OpenCraft', label: 'My own company',
    description: 'A RAG document agent: type “/opencraft-document” in chat, and it pulls prices, company data and the next document number, writes a branded quote or MoU as a PDF and files it in Google Drive.',
    idea: 'A document agent that writes OpenCraft’s price quotes and agreements from the company’s own price list, then files them in Google Drive.',
    tags: ['Next.js', 'Supabase', 'Claude Code', 'Google Drive API', 'react-pdf'],
    url: '',
    study: {
      scene: 'docs', ground: 'light',
      problem: 'Every quote was rebuilt by hand from an old one.',
      solution: 'Now one chat message writes it.',
      hook: 'A RAG document agent that writes price quotes and MoUs from the company’s own price list and files them in Google Drive.',
      tint: '#2f62e6', ink: '#ffffff',
    },
  },
  {
    slug: 'trina-ax', name: 'Trina AX', label: 'Product at Potenlab, open source',
    description: 'Self-hosted Claude Code and Codex for a whole company: shared files, team skills, MCP tools and shared AI sessions, with per-person folder permissions. Open source, 500+ GitHub stars.',
    idea: 'Self-hosted Claude Code and Codex for a whole company, with shared files, team skills and access that is checked per person.',
    tags: ['TypeScript', 'Bun', 'Go', 'MCP'],
    url: 'https://ax.trina.app',
    study: {
      scene: 'trina', ground: 'dark',
      problem: 'One AI for the whole team.',
      solution: 'If Mina can’t open it, neither can her AI.',
      value: '500+', proof: 'stars on GitHub',
      hook: 'Self-hosted Claude Code and Codex for a whole company. I built the connectors and the per-person permissions. Open source.',
      tint: '#ff5a2b', ink: '#1d0802',
    },
  },
  {
    slug: 'landing-pages', name: 'Landing pages', label: 'Clients, ZELKA Labs and YVYLORA',
    description: 'ZELKA Labs went from invisible to page one of Google, at an average position of 7.3. YVYLORA got a premium brand page that sends buyers to its official stores.',
    idea: 'Two landing pages, two problems: an indie game studio that couldn’t be found on Google, and a hair-care brand that looked like every marketplace shop.',
    tags: ['SEO', 'Web performance', 'Google Search Console', 'Landing-page design'],
    url: 'https://zelkalabs.id',
    study: {
      scene: 'pages', ground: 'split',
      problem: 'Built to be found.',
      solution: 'Built to sell.',
      value: '7.3', proof: 'average position on Google, over three months',
      hook: 'ZELKA Labs, a game studio now on page one of Google, and YVYLORA, a premium page for a hair-care brand.',
      tint: '#f7c6d6', ink: '#4a0f26',
    },
  },
  {
    slug: 'harness-agent-canvas', name: 'Harness Agent Canvas', label: 'Agent tooling',
    description: 'A canvas that shows an AI agent as a chain of steps you can read, change and talk to.',
    idea: 'AI workflows can be hard to follow when their tools, settings and conversations live in different places. This project explores a canvas for bringing those pieces together.',
    tags: ['Next.js 16', 'React 19', 'TypeScript', 'React Flow', 'Zustand', 'Framer Motion', 'Bun'],
    url: 'https://github.com/mrayandika15/harness-agent-canvas',
  },
  {
    slug: 'korean-halal-map', name: 'Korean Halal Map', label: 'Location and discovery',
    description: '1,868 halal places in Korea, turned from one map file into clean data.',
    idea: 'Finding a place to eat is a simple, very human problem. This personal project explores halal discovery in Korea through a map-based interface.',
    tags: ['TypeScript', 'Next.js', 'Supabase', 'GeoJSON', 'Bun'],
    url: 'https://github.com/mrayandika15/korean-halal-map',
  },
  {
    slug: 'a-little-less-to-do', name: 'A little less to-do', label: 'Everyday productivity',
    description: 'One task list, built in two ways to compare how a page can be drawn.',
    idea: 'Small interfaces are a good place to practise careful engineering. This task-list project is an exploration of everyday productivity with Next.js and TypeScript.',
    tags: ['Next.js', 'TypeScript', 'Redux Toolkit Query', 'Tailwind CSS'],
    url: 'https://github.com/mrayandika15/todo-list-knitto',
  },
];

export type Study = Project & { study: NonNullable<Project['study']> };
export const studies = projects.filter((project): project is Study => !!project.study);
export const small = projects.filter(project => !project.study);
export const study = (slug: string) => studies.find(project => project.slug === slug)!;

/** The next one in the same group, looping back to the first. */
export function next<T extends Project>(group: T[], slug: string): T {
  return group[(group.findIndex(project => project.slug === slug) + 1) % group.length]!;
}
