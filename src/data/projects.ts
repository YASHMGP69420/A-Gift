import type { ProjectItem } from './types';

export const PROJECTS: ProjectItem[] = [
  // SWAP PROJECT: Replace with Sipra's first featured full-stack project
  {
    id: 'fullstack-web-platform',
    index: '01',
    title: 'Full-Stack Web Platform',
    client: 'Node.js & React Stack',
    category: 'Full-Stack Systems',
    year: '2026',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-01.jpg',
    coverAlt: 'Full-Stack Web Platform — responsive application architecture preview',
    summary:
      'End-to-end full-stack web application combining a modular React + Vite frontend with an Express.js API layer and MongoDB persistence.',
    role: 'Full-Stack Developer',
    deliverables: ['RESTful API', 'React SPA', 'MongoDB Schema'],
    highlights: [
      'Designed clean client-server data contracts with input validation and structured error handling',
      'Built responsive Tailwind CSS views with predictable state synchronization',
      'Deployed production build with automated CI checks via GitHub Actions',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-01.svg',
        alt: 'Full-Stack Web Platform architecture preview I',
        caption: 'Preview I — Modular frontend and API request flow',
      },
      {
        url: '/images/gallery/frame-01.svg',
        alt: 'Full-Stack Web Platform database preview II',
        caption: 'Preview II — Document schema and endpoint layer',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's second featured backend / API project
  {
    id: 'restful-api-auth-service',
    index: '02',
    title: 'RESTful API & Auth Service',
    client: 'Express & MongoDB',
    category: 'Backend & APIs',
    year: '2026',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-02.jpg',
    coverAlt: 'RESTful API & Auth Service — backend service architecture preview',
    summary:
      'Scalable backend service implementing versioned REST endpoints, role-based access control, indexed MongoDB queries, and Postman test suites.',
    role: 'Backend Engineer',
    deliverables: ['Express Middleware', 'Auth & RBAC', 'Postman Collection'],
    highlights: [
      'Structured stateless middleware pipelines for authentication, rate limiting, and validation',
      'Optimized MongoDB indexes and aggregation queries for low-latency reads',
      'Verified endpoint contracts with automated Postman regression collections',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-02.svg',
        alt: 'RESTful API & Auth Service endpoint overview',
        caption: 'Preview I — Versioned REST routes and middleware chain',
      },
      {
        url: '/images/gallery/frame-02.svg',
        alt: 'RESTful API & Auth Service security model',
        caption: 'Preview II — Role-based access and token boundary',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's third featured cloud / storage project
  {
    id: 'cloud-storage-iam-pipeline',
    index: '03',
    title: 'Cloud Storage & IAM Pipeline',
    client: 'AWS S3 & ImageKit',
    category: 'Cloud Architecture',
    year: '2025',
    aspectRatio: '4:5',
    coverImage: '/images/projects/project-03.jpg',
    coverAlt: 'Cloud Storage & IAM Pipeline — cloud asset lifecycle preview',
    summary:
      'Cloud media and static hosting architecture leveraging Amazon S3, least-privilege IAM policies, lifecycle rules, and ImageKit CDN transforms.',
    role: 'Cloud & Systems Developer',
    deliverables: ['S3 Bucket Policy', 'IAM Roles', 'CDN Delivery'],
    highlights: [
      'Configured least-privilege IAM roles and bucket access boundaries for secure uploads',
      'Implemented automated data lifecycle transitions and edge-cached media delivery',
      'Hosted static client bundles with zero-downtime edge deployments on Vercel & Render',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-03.svg',
        alt: 'Cloud Storage & IAM Pipeline storage flow',
        caption: 'Preview I — S3 bucket isolation and CDN edge routing',
      },
      {
        url: '/images/gallery/frame-03.svg',
        alt: 'Cloud Storage & IAM Pipeline lifecycle rules',
        caption: 'Preview II — Data security and lifecycle management',
      },
    ],
  },
  // SWAP PROJECT: Replace with Sipra's fourth featured frontend / interactive project
  {
    id: 'interactive-frontend-engine',
    index: '04',
    title: 'Interactive Frontend Engine',
    client: 'React, Vite & GSAP',
    category: 'Frontend & UI',
    year: '2025',
    aspectRatio: '16:10',
    coverImage: '/images/projects/project-04.jpg',
    coverAlt: 'Interactive Frontend Engine — GPU-composited UI choreography preview',
    summary:
      'High-frame-rate React and TypeScript interface showcasing GPU-composited GSAP ScrollTrigger timelines, accessible controls, and modular components.',
    role: 'Frontend Engineer',
    deliverables: ['React + TypeScript', 'GSAP ScrollTrigger', 'Vitest Suite'],
    highlights: [
      'Engineered 60fps scroll choreography with strict prefers-reduced-motion fallbacks',
      'Built reusable accessible dialogs, keyboard navigation, and responsive layouts',
      'Backed core UI behaviors with automated Vitest and Testing Library coverage',
    ],
    galleryImages: [
      {
        url: '/images/projects/project-04.svg',
        alt: 'Interactive Frontend Engine layout preview',
        caption: 'Preview I — Responsive component system and motion grid',
      },
      {
        url: '/images/gallery/frame-04.svg',
        alt: 'Interactive Frontend Engine performance study',
        caption: 'Preview II — GPU-composited transitions and test coverage',
      },
    ],
  },
];
