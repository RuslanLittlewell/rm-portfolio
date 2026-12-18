import type { LANGUAGE_LEVELS } from '../globals/Profile'
import type { Home } from '../payload-types'

type Level = (typeof LANGUAGE_LEVELS)[number]

export const CV_FILE = 'cms/src/seed/files/ruslan-matusevich-cv.pdf'

export const MEDIATOOL_EXPERIENCE = {
  role: 'Lead Frontend Developer',
  company: 'MediaToolTV',
  period: '2020 – Present',
  employment: 'Part-time',
  highlights: [
    'Own the frontend of a large-scale React and TypeScript media management platform used daily by television broadcast teams to plan, schedule, validate, and monitor on-air content across multiple channels.',
    'Built core modules for content management, playlist planning, playout control, and multi-channel workflow coordination.',
    'Implemented real-time synchronization over WebSocket so planner and playout data stay accurate across concurrent users during live broadcast, cutting sync errors and manual refreshes.',
    'Delivered live multiviewer monitoring with HTML5, SLDP, and MSE, giving operators low-latency views of live streams inside the browser.',
    'Designed role-based navigation and permissions for planner, playout, admin, and supervisor accounts, keeping sensitive controls scoped to the right users.',
    'Applied performance optimization and Redux state management to keep complex, data-heavy screens responsive under real-time load.',
    'Extended into full-stack delivery with Node.js and Express to own features end to end.',
  ],
}

export const profile = {
  headline: 'Senior Frontend Developer | Full-Stack Developer (frontend-focused)',
  location: 'Gdansk, Poland',
  summary:
    'Senior Frontend Developer with eight years of commercial experience building web applications and websites for enterprise media, healthcare, and B2B clients. Strong command of JavaScript and TypeScript across React, Next.js, Vue.js, Angular, Svelte, Astro, and SolidJS, combining a solution-oriented approach with a focus on reliable, user-facing features. Experienced in SPA and micro-frontend architecture with Module Federation, state management, REST, GraphQL, and WebSocket integration. Applies TDD and spec-driven development (SDD), along with SSR, SSG, technical SEO, and Core Web Vitals optimization. Backend capability spans Node.js, NestJS, Express, and Golang, supporting frontend-focused full-stack delivery within cross-functional, product-driven engineering teams.',

  experience: [
    {
      role: 'Senior Frontend Developer',
      company: 'B2B Freelance',
      period: 'Oct 2024 – Present',
      location: 'Gdansk, Poland',
      highlights: [
        'Builds a Chrome side-panel Telegram client with React, TypeScript, Vite, and GramJS, adding QR, phone, and two-factor authentication so users can sign in securely, with encrypted session storage.',
        'Built a multilingual B2B landing page for an energy company from Figma designs with Astro, Svelte, and Tailwind CSS, integrating HubSpot CRM through OAuth, an interactive savings calculator, and multi-step lead forms with GA4 and Google Tag Manager conversion tracking.',
        'Improved the landing page search visibility and PageSpeed scores through static generation, hreflang and structured data, sitemaps, image and font optimization, and minimal client-side JavaScript to meet Core Web Vitals targets.',
        'Builds a full-stack business intelligence (BI) platform that collects and analyzes advertising campaign data via advertising platform APIs, with custom task management, CRM, project management, and client reporting modules tailored to individual requirements.',
        'Implemented real-time data updates via WebSocket, role-based access control, and client portals for agency clients to collaborate on projects and tasks, providing visibility into work progress.',
      ],
    },
    MEDIATOOL_EXPERIENCE,
    {
      role: 'Senior Frontend Developer',
      company: 'Civitta (ex Techvice Sp. z o.o.)',
      period: 'May 2022 – Oct 2024',
      location: 'Bialystok, Poland',
      highlights: [
        'Developed and maintained a large-scale React media management platform (Mediatool) for broadcast operations, covering content management, playlist planning, playout control, and workflow coordination.',
        'Implemented real-time updates through WebSocket for planner and workflow data, adding live multiviewer support with HTML5, WebRTC, SLDP, and MSE so broadcast operations could track changes and streams as they happen.',
        'Built client-facing applications for a healthcare data-privacy service (Qualified Health) with Next.js, React, TypeScript, TanStack Query, and Radix UI, preventing sensitive PII and PHI from reaching third-party AI language models (LLMs).',
        'Delivered a secure interview platform as web and Electron applications with React, TypeScript, and Node.js, using WebRTC for real-time video, audio, reconnectable peer sessions, and secure file sharing, so interviews ran on web or desktop.',
        'Applied role-based access, responsive layouts, and performance optimization across enterprise modules used daily by production teams.',
      ],
    },
    {
      role: 'Frontend Developer',
      company: 'Techvice',
      period: '2018 – 2022',
      location: 'Grodno, Belarus',
      highlights: [
        'Translated UI designs into production-ready React web applications and PHP websites, turning visual specifications into code ready for release.',
        'Built the frontend for the XLA metaverse platform by Xsolla from scratch, including a dynamic form builder for autogenerated content, while coordinating with cross-functional backend and international teams.',
        'Developed additional features and enhancements for existing web applications, so the products could do more over time.',
        'Provided ongoing technical support for released products, resolving issues and improving performance.',
      ],
    },
  ],

  skills: [
    {
      title: 'Architecture',
      items: ['SPA', 'Micro-frontends', 'Module Federation', 'FSD', 'Microservices', 'PWA'],
    },
    {
      title: 'Rendering, SEO & performance',
      items: ['SSR', 'SSG', 'Technical SEO', 'Core Web Vitals'],
    },
    {
      title: 'Accessibility',
      items: ['WCAG'],
    },
    {
      title: 'APIs & real-time',
      items: ['REST API', 'GraphQL', 'WebSocket', 'Server-Sent Events', 'OpenAPI', 'Swagger', 'OAuth'],
    },
    {
      title: 'Process',
      items: ['TDD', 'SDD', 'Agile', 'Scrum'],
    },
  ],
  technologies: [
    {
      title: 'Languages',
      items: ['JavaScript', 'TypeScript', 'HTML5', 'CSS3', 'SCSS', 'PHP', 'Golang'],
    },
    {
      title: 'Frameworks',
      items: ['React', 'Next.js', 'Vue.js', 'Angular', 'Svelte', 'Astro', 'SolidJS', 'React Native'],
    },
    {
      title: 'UI & styling',
      items: [
        'Tailwind CSS',
        'Radix',
        'shadcn/ui',
        'Styled Components',
        'Material UI',
        'Chakra UI',
        'Ant Design',
        'Figma',
      ],
    },
    {
      title: 'State & data fetching',
      items: ['Zustand', 'Recoil', 'Redux Toolkit', 'Effector', 'Nanostores', 'RxJS', 'TanStack Query'],
    },
    {
      title: 'Backend & databases',
      items: ['Node.js', 'NestJS', 'Express', 'PostgreSQL', 'Redis', 'Prisma', 'TypeORM', 'S3'],
    },
    {
      title: 'Libraries & integrations',
      items: ['TipTap', 'Chart.js', 'DndKit', 'GramJS', 'WordPress', 'HubSpot CRM', 'Telegram Bot API'],
    },
    {
      title: 'SEO & analytics',
      items: [
        'Lighthouse',
        'PageSpeed Insights',
        'Schema.org',
        'Search Console',
        'Google Analytics 4',
        'Google Tag Manager',
      ],
    },
    {
      title: 'Tooling & testing',
      items: ['Vite', 'Webpack', 'Docker', 'Git', 'GitLab', 'Jira', 'Cypress', 'Playwright'],
    },
    {
      title: 'AI-assisted engineering',
      items: ['Claude Code', 'OpenAI Codex'],
    },
  ],

  languages: [
    { language: 'Russian', level: 'Native' },
    { language: 'Belarusian', level: 'Advanced' },
    { language: 'English', level: 'Upper-Intermediate' },
    { language: 'Polish', level: 'Intermediate' },
    { language: 'German', level: 'Elementary' },
  ] satisfies { language: string; level: Level }[],

  certifications: [
    {
      title: 'Frontend Development Courses',
      issuer: 'IT Academy, Minsk',
      period: '2017 – 2018',
    },
    {
      title: 'Ongoing professional development',
      description:
        'Modern frontend frameworks and AI-assisted engineering tools, including Claude Code and OpenAI Codex.',
    },
  ],
  education: [
    {
      institution: 'Yanka Kupala State University of Grodno',
      degree: "Bachelor's Degree, Web Design and Programming",
      period: '2013 – 2016',
    },
  ],

  cvDownloadName: 'Ruslan Matusevich – CV.pdf',
}

type Target = NonNullable<Home['profileSections']>[number]['opens']

export const profileSectionTargets: Record<string, Target> = {
  Skills: 'skills',
  Technologies: 'technologies',
  Languages: 'languages',
  CV: 'cv',
  Summary: 'summary',
  'Work History': 'experience',
  Certifications: 'certifications',
}
