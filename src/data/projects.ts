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
    coverImage: '/images/projects/cover-ai-interview.svg',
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
        url: '/images/projects/cover-ai-interview.svg',
        alt: 'AI Interview Prep Platform voice interview flow',
        caption: 'Preview I — Resume parsing & Web Speech API mock interview session',
      },
    ],
  },
  {
    id: 'pinterest-clone-platform',
    index: '02',
    title: 'Pinterest Clone',
    client: 'EJS · Express · Passport · MongoDB',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/cover-pinterest.webp',
    coverAlt:
      'Pinterest Clone — full-stack image-sharing platform with Express REST APIs',
    summary:
      'Full-stack image-sharing platform built with Express.js, EJS, Passport local authentication, Multer image uploads, and Mongoose/MongoDB persistence.',
    role: 'Full-Stack Developer',
    deliverables: ['Passport Auth & Sessions', 'Multer Image Uploads', 'Mongoose + Express'],
    repoUrl: 'https://github.com/sipra32/PINTEREST',
    highlights: [
      'Built session-based user authentication using Passport (passport-local-mongoose) and express-session',
      'Implemented board/post creation and image upload workflows with Multer and EJS server-rendered views',
      'Modeled and persisted user accounts and uploaded pins in MongoDB via Mongoose',
    ],
    galleryImages: [
      {
        url: '/images/projects/cover-pinterest.webp',
        alt: 'Pinterest Clone masonry feed and authentication',
        caption: 'Preview I — User authentication and visual pin feed',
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
    coverImage: '/images/projects/cover-banking.svg',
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
        url: '/images/projects/cover-banking.svg',
        alt: 'Online Banking System transaction operations',
        caption: 'Preview I — Deposit, withdrawal, and transfer validation flow',
      },
    ],
  },
  {
    id: 'safeher-women-safety',
    index: '04',
    title: 'SafeHer · Women Safety',
    client: 'React · Leaflet · Express · SSE',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/cover-safeher.svg',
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
        url: '/images/projects/cover-safeher.svg',
        alt: 'SafeHer SOS dispatch and live GPS tracking interface',
        caption: 'Preview I — 1-click SOS dispatch, radar grid, and live GPS tracking',
      },
    ],
  },
  {
    id: 'microhub-warehouse-discovery',
    index: '05',
    title: 'MicroHub',
    client: 'React · Leaflet · Express · JWT',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/cover-microhub.svg',
    coverAlt: 'MicroHub — hyperlocal micro-warehouse discovery and booking platform',
    summary:
      'Full-stack hyperlocal micro-warehouse discovery and booking platform built with React, Leaflet maps, Express.js, JWT auth, Helmet, and Multer, deployed live on Vercel.',
    role: 'Full-Stack Developer',
    deliverables: ['React + Leaflet Maps', 'Express + JWT + Multer', 'Live Vercel Deployment'],
    repoUrl: 'https://github.com/sipra32/microhub',
    liveUrl: 'https://microhub-rho.vercel.app',
    highlights: [
      'Built discovery and booking flows matching logistics providers with local backroom, mezzanine, and cold storage',
      'Designed clean availability and capacity listing views for small retail store partners',
      'Deployed production build live on Vercel',
    ],
    galleryImages: [
      {
        url: '/images/projects/cover-microhub.svg',
        alt: 'MicroHub micro-warehouse discovery and booking',
        caption: 'Preview I — Hyperlocal micro-warehouse search and capacity booking',
      },
    ],
  },
  {
    id: 'library-management-system',
    index: '06',
    title: 'Library Management',
    client: 'Node.js · Express · JWT · bcryptjs',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/cover-library.svg',
    coverAlt: 'Library Management System — catalog, issue, and return tracking application',
    summary:
      'Full-stack Library Management System built with Node.js, Express.js, JWT authentication, and bcryptjs password hashing for catalog records and issue/return workflows.',
    role: 'Full-Stack Developer',
    deliverables: ['Express REST API', 'JWT & bcryptjs Auth', 'Catalog & Issue Ledger'],
    repoUrl: 'https://github.com/sipra32/Library-Management-System',
    highlights: [
      'Built Express.js REST endpoints for book catalog, member issue/return, and availability tracking',
      'Secured user sessions with JWT (jsonwebtoken) and bcryptjs password hashing',
      'Published full source repository on GitHub',
    ],
    galleryImages: [
      {
        url: '/images/projects/cover-library.svg',
        alt: 'Library Management System catalog and issue tracking',
        caption: 'Preview I — Catalog records and book issue/return workflows',
      },
    ],
  },
];
