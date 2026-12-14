import type { ProjectItem } from './types';

export const PROJECTS: ProjectItem[] = [
  {
    id: 'ai-interview-prep-platform',
    index: '01',
    title: 'AI Interview Prep Platform',
    client: 'React · Node · Express · MongoDB',
    category: 'Full-Stack & AI',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-01.jpg',
    coverAlt:
      'AI-Powered Interview Preparation Platform — resume upload and voice mock interview app',
    summary:
      'Full-stack web application where users upload a resume and practise voice-based mock interviews via the Web Speech API, powered by OpenRouter AI and MongoDB.',
    role: 'Full-Stack Developer',
    deliverables: ['React + Web Speech API', 'OpenRouter Express API', 'MongoDB + PDF Export'],
    highlights: [
      'Built a resume-upload and voice-based mock interview workflow using the browser Web Speech API',
      'Integrated the OpenRouter AI API through Express.js routes to generate tailored questions and structured feedback',
      'Persisted interview sessions and evaluations in MongoDB with one-click PDF report export',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-01.svg',
        alt: 'AI Interview Prep Platform voice interview flow',
        caption: 'Preview I — Resume parsing & Web Speech API mock interview session',
      },
      {
        url: '/images/gallery/frame-01.svg',
        alt: 'AI Interview Prep Platform feedback & PDF export',
        caption: 'Preview II — OpenRouter feedback generation & PDF report export',
      },
    ],
  },
  {
    id: 'pinterest-clone-platform',
    index: '02',
    title: 'Pinterest Clone',
    client: 'HTML · CSS · JS · Node · MongoDB',
    category: 'Full-Stack Systems',
    year: '2025',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-02.jpg',
    coverAlt:
      'Pinterest Clone — full-stack image-sharing platform with Express REST APIs',
    summary:
      'Full-stack image-sharing platform featuring user authentication and user-generated content, backed by Express.js RESTful APIs and MongoDB.',
    role: 'Full-Stack Developer',
    deliverables: ['User Auth & UGC', 'Express RESTful APIs', 'Postman Test Suite'],
    repoUrl: 'https://github.com/sipra32/PINTEREST',
    highlights: [
      'Developed user login, board/post creation, and image-sharing flows with RESTful Express.js endpoints',
      'Modeled and persisted user accounts and uploaded posts in MongoDB',
      'Verified all backend routes and database integrations end-to-end using Postman',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-02.svg',
        alt: 'Pinterest Clone masonry feed and authentication',
        caption: 'Preview I — User authentication and visual pin feed',
      },
      {
        url: '/images/gallery/frame-02.svg',
        alt: 'Pinterest Clone REST API endpoints',
        caption: 'Preview II — Express.js routing and MongoDB persistence verified in Postman',
      },
    ],
  },
  {
    id: 'online-banking-system',
    index: '03',
    title: 'Online Banking System',
    client: 'Java · Relational SQL',
    category: 'Core Java & SQL',
    year: '2025',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-03.jpg',
    coverAlt:
      'Online Banking System — Java and SQL transactional account management application',
    summary:
      'Transactional banking application in Java supporting deposit, withdrawal, fund transfer, and balance-check operations with strict input validation and SQL persistence.',
    role: 'Backend & Database Developer',
    deliverables: ['Java Core Logic', 'SQL Schema Design', 'Transaction Validation'],
    highlights: [
      'Implemented deposit, withdrawal, transfer, and balance-check workflows with data validation guards',
      'Designed and queried a normalized relational SQL database for accounts and transaction history',
      'Ensured consistent balance updates and reliable retrieval across multi-step operations',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-03.svg',
        alt: 'Online Banking System transaction operations',
        caption: 'Preview I — Deposit, withdrawal, and transfer validation flow',
      },
      {
        url: '/images/gallery/frame-03.svg',
        alt: 'Online Banking System relational SQL schema',
        caption: 'Preview II — Relational SQL account and transaction ledger queries',
      },
    ],
  },
  {
    id: 'thiranex-web-internship',
    index: '04',
    title: 'Web Dev Internship',
    client: 'Thiranex · LOR Received',
    category: 'Industry Experience',
    year: '2025',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-04.jpg',
    coverAlt:
      'Thiranex Web Development Internship — production web engineering and Letter of Recommendation',
    summary:
      'Completed a hands-on Web Development Internship at Thiranex, building responsive web modules, collaborating across full-stack tasks, and earning a Letter of Recommendation.',
    role: 'Web Development Intern',
    deliverables: ['Responsive Web UI', 'API Integration', 'Letter of Recommendation'],
    highlights: [
      'Delivered responsive frontend components and integrated backend REST endpoints in production workflows',
      'Applied clean HTML5, CSS3, JavaScript, and React.js practices under engineering review',
      'Awarded a formal Letter of Recommendation (LOR) from Thiranex for technical execution and ownership',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-04.svg',
        alt: 'Thiranex Web Development Internship overview',
        caption: 'Preview I — Production web modules and responsive UI delivery',
      },
      {
        url: '/images/gallery/frame-04.svg',
        alt: 'Thiranex Letter of Recommendation milestone',
        caption: 'Preview II — Internship completion & Letter of Recommendation',
      },
    ],
  },
  {
    id: 'safeher-women-safety',
    index: '05',
    title: 'SafeHer · Women Safety',
    client: 'JavaScript · Real-Time SSE · Maps',
    category: 'Full-Stack & AI',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-01.jpg',
    coverAlt: 'SafeHer — real-time Women Safety and Emergency Assistance web platform',
    summary:
      'Full-stack real-time Women Safety & Emergency Assistance platform featuring 1-click SOS dispatch, live GPS tracking, verified volunteer coordination, and encrypted safety profiles.',
    role: 'Full-Stack Developer',
    deliverables: ['1-Click SOS & Live GPS', 'Volunteer SSE Queue', 'AES-256-GCM & Admin KPI'],
    repoUrl: 'https://github.com/sipra32/Women-Safety',
    highlights: [
      'Implemented 1-click SOS panic dispatch, silent alert mode, and shareable live-tracking URLs (/#track/<token>)',
      'Built a verified Volunteer/Support Team queue over SSE with atomic Accept/Decline dispatch and status workflows',
      'Added AES-256-GCM encrypted safety profiles, Safe Zones mapping, and an Admin KPI governance dashboard',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-01.svg',
        alt: 'SafeHer SOS dispatch and live GPS tracking interface',
        caption: 'Preview I — 1-click SOS dispatch, radar grid, and live GPS tracking',
      },
      {
        url: '/images/gallery/frame-01.svg',
        alt: 'SafeHer volunteer queue and admin KPI dashboard',
        caption: 'Preview II — Volunteer coordination and Admin KPI governance',
      },
    ],
  },
  {
    id: 'microhub-warehouse-discovery',
    index: '06',
    title: 'MicroHub',
    client: 'JavaScript · Vercel · Full-Stack',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-02.jpg',
    coverAlt: 'MicroHub — hyperlocal micro-warehouse discovery and booking platform',
    summary:
      'Full-stack hyperlocal micro-warehouse discovery and booking platform connecting logistics and e-commerce providers with local retail stores offering unused storage capacity.',
    role: 'Full-Stack Developer',
    deliverables: ['Hyperlocal Discovery', 'Space Booking Flow', 'Live Vercel Deployment'],
    repoUrl: 'https://github.com/sipra32/microhub',
    liveUrl: 'https://microhub-rho.vercel.app',
    highlights: [
      'Built discovery and booking flows matching logistics providers with local backroom, mezzanine, and cold storage',
      'Designed clean availability and capacity listing views for small retail store partners',
      'Deployed production build live on Vercel',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-02.svg',
        alt: 'MicroHub micro-warehouse discovery and booking',
        caption: 'Preview I — Hyperlocal micro-warehouse search and capacity booking',
      },
      {
        url: '/images/gallery/frame-02.svg',
        alt: 'MicroHub partner store listings',
        caption: 'Preview II — Retail partner storage onboarding and live deployment',
      },
    ],
  },
  {
    id: 'visitor-counter-python',
    index: '07',
    title: 'Visitor Counter',
    client: 'Python · Automation',
    category: 'Core Java & SQL',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-03.jpg',
    coverAlt: 'VisitorCounter_sip — Python visitor counting and tracking utility',
    summary:
      'Python-based visitor counting and tracking application built for lightweight traffic monitoring and count persistence.',
    role: 'Python Developer',
    deliverables: ['Python Core Logic', 'Count Persistence', 'CLI / Web Tracking'],
    repoUrl: 'https://github.com/sipra32/VisitorCounter_sip',
    highlights: [
      'Implemented reliable visitor count tracking and state persistence in Python',
      'Structured clean modular helper functions for accurate count increments and retrieval',
      'Published open-source repository on GitHub',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-03.svg',
        alt: 'VisitorCounter Python implementation',
        caption: 'Preview I — Python visitor tracking module',
      },
    ],
  },
  {
    id: 'library-management-system',
    index: '08',
    title: 'Library Management',
    client: 'Core Systems · GitHub',
    category: 'Core Java & SQL',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-04.jpg',
    coverAlt: 'Library Management System — catalog, issue, and return tracking application',
    summary:
      'Structured Library Management System handling book catalog records, member issue/return tracking, and inventory state management.',
    role: 'Backend Developer',
    deliverables: ['Catalog Management', 'Issue & Return Flow', 'Record Validation'],
    repoUrl: 'https://github.com/sipra32/Library-Management-System',
    highlights: [
      'Built book catalog, issue, return, and availability tracking workflows',
      'Enforced clean validation rules for member borrowing limits and record consistency',
      'Published source repository on GitHub',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-04.svg',
        alt: 'Library Management System catalog and issue tracking',
        caption: 'Preview I — Catalog records and book issue/return workflows',
      },
    ],
  },
];
