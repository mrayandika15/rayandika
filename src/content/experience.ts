import type { logos } from './logos.js';

export const services = [
  { title: 'AI agent teams', description: 'Specialized agents that coordinate, delegate tasks, and work toward a shared business outcome.', deliverable: 'Multi-agent architecture & orchestration' },
  { title: 'Workflows that do the work', description: 'Agent workflows that connect agents to your tools and automate complex business processes, with human checkpoints where needed.', deliverable: 'Tool integration & workflow automation' },
  { title: 'Software that holds it together', description: 'Full-stack apps that turn an agent workflow into a usable product, and fast landing pages built to be found on Google.', deliverable: 'Full-stack, landing pages, SEO & speed' },
];

export interface Experience {
  title: string;
  /** Company, or the area of work. */
  context: string;
  /** Its mark in logos.js. */
  logo: keyof typeof logos;
  dates?: string;
  projects?: string;
  link?: { href: string; label: string };
  bullets: string[];
}

// Titles, companies and dates match the Upwork profile and the CV, except Disketsa: on December 27, 2026 the owner had it take the place of Clap Creative Agency, which those two still name. Its title, dates and text come from the owner's LinkedIn profile. The badges on the home page (src/3d/scenes.js) and their description (scenes.ts) name the same five jobs.
export const experience: Experience[] = [
  {
    title: 'Software Engineer Lead',
    context: 'Potenlab',
    logo: 'potenlab',
    dates: 'Nov 2025 – Present',
    link: { href: 'work/trina-ax/', label: 'Read the Trina AX case' },
    bullets: [
      'Designed and developed agent workflows and agentic team systems to automate complex business processes.',
      'Built multi-agent architectures where specialized AI agents collaborate, delegate tasks, and execute workflows with minimal human intervention.',
      'Integrated tools and designed scalable orchestration to improve operational efficiency, streamline team collaboration, and accelerate business execution.',
    ],
  },
  {
    title: 'Lead Software Engineer',
    context: 'Disketsa Digital Consultant Agency',
    logo: 'disketsa',
    dates: 'Aug 2023 – Present',
    bullets: [
      'Led the development of a web-based reservation system from concept to deployment, with technical leadership and architectural guidance for the engineering team.',
      'Set and enforced coding standards, ran code reviews, and mentored team members.',
    ],
  },
  {
    title: 'Software Engineer',
    context: 'Sovware Data Mandiri',
    logo: 'sovware',
    dates: 'Nov 2023 – Aug 2025',
    bullets: [
      'Developed and maintained scalable solutions using Python and Java, and built reusable frontend libraries to improve product performance and user experience.',
      'Optimized codebases and software architecture to strengthen reliability and long-term maintainability.',
      'Accelerated feature delivery, expanded product capabilities, and streamlined client onboarding while aligning technical work with business objectives and product strategy.',
    ],
  },
  {
    title: 'Frontend Developer',
    context: 'AKASIA',
    logo: 'akasia',
    dates: 'Oct 2023 – Aug 2024',
    projects: 'Kalbe Farma, Gaji Cermat and CPP',
    bullets: [
      'Led feature development and delivery across multiple projects, including interactive Polling, Applications, and Agenda modules.',
      'Maintained and optimized Gaji Cermat web and mobile applications for performance, reliability, and user experience.',
      'Developed HR management tools for CPP to simplify internal workflows, collaborating with cross-functional teams on intuitive interfaces and high-quality releases.',
    ],
  },
  {
    title: 'Frontend Developer',
    context: 'Braga Technologies',
    logo: 'braga',
    dates: 'Jul 2022 – Nov 2023',
    bullets: [
      'Built responsive, interactive interfaces for GIS applications across devices.',
      'Modernized existing apps with MapLibre, Next.js, TypeScript, Tailwind CSS, Material UI, and Axios.',
    ],
  },
];
