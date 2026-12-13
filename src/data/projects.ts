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
];
