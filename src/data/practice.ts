import type { PracticeDiscipline } from './types';

export const PRACTICE_EYEBROW = 'Engineering & Cloud Stack';
export const PRACTICE_TITLE = 'Practice & Capabilities';
export const PRACTICE_INTRO =
  'Full-stack systems engineering, computer science fundamentals, and cloud architecture — pairing clean backend design with tactile frontend craft.';

export const PRACTICE_DISCIPLINES: PracticeDiscipline[] = [
  {
    id: 'core-cs',
    index: '01',
    title: 'Core CS',
    tagline: 'Foundational systems thinking, concurrency & complexity analysis',
    summary:
      'Strong grounding in algorithmic problem solving, object-oriented architecture, operating systems, multithreaded execution, and relational/storage internals on Linux.',
    deliverables: [
      'Algorithmic design & time/space complexity optimization',
      'Thread-safe concurrency & OS-level process reasoning',
      'Normalized schema & DBMS query performance tuning',
    ],
    tools: [
      'Data Structures & Algorithms',
      'Object-Oriented Design',
      'Operating Systems',
      'Database Management Systems',
      'Multithreading',
      'Complexity Analysis',
      'Linux',
    ],
    metric: {
      label: 'Core Foundations',
      value: '07 Modules',
    },
  },
  {
    id: 'languages',
    index: '02',
    title: 'Languages',
    tagline: 'Polyglot problem solving across JVM, web runtime & scripting',
    summary:
      'Fluency across strongly-typed object-oriented systems in Java, asynchronous full-stack application logic in JavaScript, and rapid automation or algorithmic scripting in Python.',
    deliverables: [
      'Clean OOP abstractions & collections-driven logic in Java',
      'Async event-driven UI & server workflows in JavaScript',
      'Algorithmic prototyping & data utilities in Python',
    ],
    tools: ['Java', 'JavaScript', 'Python'],
    metric: {
      label: 'Primary Languages',
      value: '03 Runtimes',
    },
  },
  {
    id: 'backend-databases',
    index: '03',
    title: 'Backend & Databases',
    tagline: 'Scalable Node services, document modeling & REST architecture',
    summary:
      'Designing modular Express.js APIs on Node.js with MongoDB persistence, clean resource contracts, validation boundaries, and predictable error handling.',
    deliverables: [
      'Versioned RESTful API design & middleware pipelines',
      'MongoDB document schema modeling & indexing',
      'Authentication, rate limiting & stateless service layers',
    ],
    tools: ['Node.js', 'Express.js', 'MongoDB', 'RESTful API Design'],
    metric: {
      label: 'Service Layer',
      value: 'REST + NoSQL',
    },
  },
  {
    id: 'frontend',
    index: '04',
    title: 'Frontend',
    tagline: 'Component architecture, responsive CSS & GSAP choreography',
    summary:
      'Building fast React (Vite) applications styled with semantic HTML5, CSS3, and Tailwind CSS, elevated with GSAP ScrollTrigger motion and accessible interaction patterns.',
    deliverables: [
      'Component-driven SPAs powered by React & Vite',
      'Responsive design systems in HTML5, CSS3 & Tailwind CSS',
      'Scroll-scrubbed motion & timeline choreography with GSAP',
    ],
    tools: ['React (Vite)', 'HTML5', 'CSS3', 'Tailwind CSS', 'GSAP'],
    metric: {
      label: 'Interface Craft',
      value: '60fps UI',
    },
  },
  {
    id: 'tools-platforms',
    index: '05',
    title: 'Tools & Platforms',
    tagline: 'Version control, CI pipelines, API testing & edge media delivery',
    summary:
      'Streamlined shipping workflows using Git/GitHub branching, automated GitHub Actions CI, Postman API verification, Vercel/Render deployments, and ImageKit media optimization.',
    deliverables: [
      'Automated CI checks & workflows via GitHub Actions',
      'End-to-end API collections & regression checks in Postman',
      'Zero-downtime hosting & CDN media delivery (Vercel, Render, ImageKit)',
    ],
    tools: [
      'Git',
      'GitHub',
      'GitHub Actions',
      'Postman',
      'Vercel',
      'Render',
      'ImageKit',
    ],
    metric: {
      label: 'Shipping Pipeline',
      value: 'CI/CD Ready',
    },
  },
  {
    id: 'cloud-certifications',
    index: '06',
    title: 'Cloud & Certifications',
    tagline: 'Salesforce Agentic credentials, AWS S3 & secure storage architecture',
    summary:
      'Certified in Salesforce Agentic capabilities alongside practical cloud storage architecture on Amazon S3, least-privilege IAM policies, data lifecycle rules, and static web hosting.',
    deliverables: [
      'Salesforce Agentic certified workflows & cloud readiness',
      'Least-privilege IAM roles, bucket policies & data security',
      'S3 lifecycle automation & static web hosting pipelines',
    ],
    tools: [
      'Salesforce Agentic Certifications',
      'Amazon S3',
      'IAM',
      'Cloud Storage Architecture',
      'Data Security',
      'Data Lifecycle Management',
      'Static Web Hosting',
    ],
    metric: {
      label: 'Cloud Focus',
      value: 'AWS + Agentic',
    },
  },
];
