import type { CertificationItem, PracticeDiscipline } from './types';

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
    tools: ['Python', 'JavaScript', 'Java', 'SQL'],
    metric: {
      label: 'Primary Languages',
      value: '04 Languages',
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
    tools: ['Node.js', 'Express.js', 'MongoDB', 'SQL', 'RESTful APIs'],
    metric: {
      label: 'Service Layer',
      value: 'SQL + NoSQL',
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
    tagline: 'AWS S3 & EC2 basics, KPMG, Forage GenAI, HackerRank & Thiranex LOR',
    summary:
      'Hands-on cloud storage and compute fundamentals on AWS S3 and Amazon EC2, backed by industry certifications from KPMG, Forage, HackerRank, Infosys, and a Web Development Internship Letter of Recommendation from Thiranex.',
    deliverables: [
      'AWS S3 Basics & Amazon EC2 Basics (Coursera / AWS)',
      'KPMG Virtual Training & Forage Generative AI Data Simulation',
      'Thiranex Web Development Internship (Letter of Recommendation)',
    ],
    tools: [
      'AWS S3 Basics',
      'Amazon EC2 Basics',
      'KPMG Virtual Training',
      'Forage GenAI Simulation',
      'HackerRank (SQL, Python, Java, HTML, CSS)',
      'Infosys Python Certification',
      'Thiranex Internship (LOR)',
    ],
    metric: {
      label: 'Verified Credentials',
      value: '06+ Certs',
    },
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'thiranex-internship',
    index: '01',
    title: 'Web Development Internship',
    issuer: 'Thiranex',
    badge: 'Letter of Recommendation',
    summary:
      'Completed an industry Web Development Internship delivering responsive UI components and RESTful API integrations, earning a formal Letter of Recommendation.',
    skills: ['HTML5', 'CSS3', 'JavaScript', 'React.js', 'REST APIs'],
  },
  {
    id: 'aws-s3-ec2-basics',
    index: '02',
    title: 'AWS S3 & Amazon EC2 Basics',
    issuer: 'Coursera · Amazon Web Services',
    badge: 'Cloud Foundations',
    summary:
      'Completed foundational AWS training covering S3 object storage, bucket access concepts, and Amazon EC2 virtual compute provisioning.',
    skills: ['Amazon S3', 'Amazon EC2', 'Cloud Fundamentals'],
  },
  {
    id: 'forage-genai-simulation',
    index: '03',
    title: 'Generative AI Data Simulation',
    issuer: 'Forage',
    badge: 'Job Simulation',
    summary:
      'Applied generative AI workflows to real-world business data simulation tasks, translating analytical findings into structured recommendations.',
    skills: ['Generative AI', 'Data Analysis', 'Business Insights'],
  },
  {
    id: 'kpmg-virtual-training',
    index: '04',
    title: 'KPMG Virtual Training Program',
    issuer: 'KPMG',
    badge: 'Virtual Program',
    summary:
      'Completed KPMG virtual training focused on structured problem-solving, data quality assessment, and clear stakeholder communication.',
    skills: ['Data Quality', 'Analytical Thinking', 'Communication'],
  },
  {
    id: 'hackerrank-verified',
    index: '05',
    title: 'SQL, Python, Java, HTML & CSS',
    issuer: 'HackerRank',
    badge: 'Skill Assessments',
    summary:
      'Verified core programming and query proficiency across SQL, Python, Java, HTML, and CSS through timed coding assessments.',
    skills: ['SQL', 'Python', 'Java', 'HTML', 'CSS'],
  },
  {
    id: 'infosys-python',
    index: '06',
    title: 'Python Certification',
    issuer: 'Infosys',
    badge: 'Verified Credential',
    summary:
      'Earned Infosys Python certification covering core syntax, data structures, functions, and object-oriented scripting.',
    skills: ['Python', 'OOP', 'Problem Solving'],
  },
];
