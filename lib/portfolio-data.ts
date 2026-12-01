export interface FeaturedProject {
  id: string;
  index: string;
  title: string;
  period: string;
  stack: string[];
  summary: string;
  highlights: string[];
  liveUrl: string;
  liveCta: string;
  repoUrl?: string;
  repoCta?: string;
  imagePath: string;
}

export interface CapabilityGroup {
  id: string;
  index: string;
  category: string;
  skills: string[];
  description: string;
}

export interface ArchiveItem {
  id: string;
  index: string;
  title: string;
  organization: string;
  period: string;
  category: 'Automation & AI' | 'Tracking & Web' | 'Data & Cloud' | 'Computer Vision & Web';
  summary: string;
  technologies: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  period: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  location: string;
}

export const BANNED_BUZZWORDS = [
  'next-gen',
  'elevate',
  'seamless',
  'passionate',
  'cutting-edge',
  'unlock',
  'craft',
  'delve',
  'synergy',
  'solutions-driven',
] as const;

export const HERO_CONTENT = {
  name: 'Vo Ngoc Minh',
  headline: 'Technical Consultant & Web Developer',
  subheadline:
    'Currently supporting Google Ads as a Technical Solution Specialist at TDCX in Kuala Lumpur. I debug front-end web ecosystems, build reliable conversion tracking architectures, and ship web applications with Next.js, React, and JavaScript.',
  location: 'Kuala Lumpur, Malaysia',
  currentFocus: 'TDCX (Google Project) · Web Applications & Tracking Architecture',
  primaryCta: 'View Recent Projects',
  secondaryCta: 'Email Minh',
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'tabflow',
    index: '01',
    title: 'TabFlow (SaveTab)',
    period: '2025 · Web Application',
    stack: ['Next.js', 'React', 'JavaScript'],
    summary:
      'Kanban-style tab organizer built with Next.js for saving and revisiting browser tabs without window clutter. Supports color-coded tab groups, drag-and-drop reordering across columns (including dropping a tab to create a new group), automatic sub-grouping by YouTube channel with video duration badges, tab group import, synced user state, light/dark mode, and a VI/EN bilingual toggle.',
    highlights: [
      'Color-coded tab groups with multi-column drag-and-drop reordering and drop-to-create group workflows',
      'Automatic YouTube channel sub-grouping with parsed video duration badges',
      'Tab group batch import, synced user state, light/dark mode, and VI/EN bilingual toggle',
    ],
    liveUrl: 'https://savetab.vercel.app/',
    liveCta: 'Open TabFlow',
    repoUrl: 'https://github.com/MeinHserhT/savetab',
    repoCta: 'View Source',
    imagePath: '/assets/aistudio/Gemini_Generated_Image_xgvkpxgvkpxgvkpx_b98a5ff8.jpeg',
  },
  {
    id: 'xiangqi',
    index: '02',
    title: 'Cờ Tướng - Xiangqi Master',
    period: '2025 · Real-Time Strategy App',
    stack: ['Next.js', 'React', 'JavaScript'],
    summary:
      'Online Chinese Chess (Xiangqi / Cờ Ngửa) and Mystery Chess (Jieqi / Cờ Úp) web application built with Next.js. Supports real-time online matchmaking with Elo rankings and leaderboards, 2-player friend rooms, a 4-level AI opponent mode, move notation history, and classic opening references.',
    highlights: [
      'Dual-mode engine supporting standard Chinese Chess (Xiangqi / Cờ Ngửa) and Mystery Chess (Jieqi / Cờ Úp)',
      'Real-time online matchmaking with Elo ratings, leaderboards, and private 2-player friend rooms',
      '4-level AI opponent mode paired with algebraic move notation history and classic opening references',
    ],
    liveUrl: 'https://cotuongonl.vercel.app/',
    liveCta: 'Play Xiangqi Master',
    imagePath: '/assets/aistudio/Gemini_Generated_Image_q9j23aq9j23aq9j2_6e7ce506.jpeg',
  },
];

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: 'web-development',
    index: '01',
    category: 'Web Development',
    skills: ['Next.js', 'React.js', 'JavaScript', 'HTML', 'CSS'],
    description:
      'Front-end and full-stack interactive web applications, state management, responsive editorial layouts, and browser DOM debugging.',
  },
  {
    id: 'technical-consulting',
    index: '02',
    category: 'Technical Consulting & Tracking',
    skills: [
      'Google Ads Conversion Tracking',
      'Google Tag Manager (GTM)',
      'Google Analytics 4 (GA4)',
      'Technical Troubleshooting',
      'Stakeholder Documentation',
    ],
    description:
      'Production tag auditing, cross-domain attribution diagnostics, privacy-compliant measurement implementation, and clear guidance for technical and non-technical teams.',
  },
  {
    id: 'ai-workflow-automation',
    index: '03',
    category: 'AI-Assisted Workflow Automation',
    skills: [
      'AI Coding Assistants',
      'Bookmarklets',
      'DOM Automation',
      'MutationObserver',
      'Trusted Types',
    ],
    description:
      'Using AI coding assistants to design and ship browser tools that remove repetitive steps from daily support work: note generation, form autofill, tag lookups, and live status views on top of existing internal tools.',
  },
];

export const ARCHIVE_ITEMS: ArchiveItem[] = [
  {
    id: 'omnitool',
    index: '01',
    title: 'Omnitool: AI-Assisted Support Tooling',
    organization: 'TDCX / Google Project',
    period: '2024 to Present',
    category: 'Automation & AI',
    summary:
      'Built a suite of 5 browser tools (about 3,000 lines of JavaScript) with AI coding assistants to automate daily work on internal case-management, QA, and team-status tools. Includes a case-note builder with 18 presets and business-day follow-up scheduling, one-click QA form autofill, a GTM / GA4 / Google Ads tag ID scanner, and a live team-availability panel.',
    technologies: ['JavaScript', 'Bookmarklets', 'MutationObserver', 'Trusted Types', 'AI Coding Assistants'],
  },
  {
    id: 'google-ads-tracking',
    index: '02',
    title: 'Google Ads & Web Tracking Implementations',
    organization: 'TDCX / Google Project',
    period: '2024 to Present',
    category: 'Tracking & Web',
    summary:
      'Debugged and optimized JavaScript and HTML implementations for Vietnamese clients and architected privacy-compliant tracking setups across Google Tag Manager, GA4, and Google Ads Conversion Tracking.',
    technologies: ['JavaScript', 'HTML', 'Google Tag Manager', 'GA4', 'Google Ads'],
  },
  {
    id: 'azure-synapse-pipeline',
    index: '03',
    title: 'Enterprise Medallion Data Architecture & SAP Migration',
    organization: 'Rackspace',
    period: '2023 to 2024',
    category: 'Data & Cloud',
    summary:
      'Architected end-to-end cloud data pipelines using a Medallion Architecture, automated batch ingestion workflows from SAP and Oracle DMS, and migrated legacy SAP queries to cloud analytical engines with 100% data integrity.',
    technologies: ['Cloud Architecture', 'Medallion Architecture', 'SAP Migration', 'Oracle DMS', 'BI Reporting'],
  },
  {
    id: 'video-search-cv',
    index: '04',
    title: 'Real-Time Video Search & Computer Vision Web App',
    organization: 'Vietbando',
    period: '2021',
    category: 'Computer Vision & Web',
    summary:
      'Built a full-stack React.js application for video upload and real-time feature extraction using fine-tuned YOLO and ResNet models (Market-1501 and Duke MTMC datasets) paired with a custom natural-language metadata search engine.',
    technologies: ['React.js', 'JavaScript', 'YOLO', 'ResNet', 'Metadata Search'],
  },
];

export const EXPERIENCE_ITEMS: ExperienceItem[] = [
  {
    id: 'tdcx',
    organization: 'TDCX (Google Project)',
    role: 'Technical Solution Specialist',
    period: 'Feb 2024 to Present',
    location: 'Kuala Lumpur, Malaysia',
    summary:
      'Technical support and custom JavaScript/HTML solutions for Google Ads clients, end-to-end GTM/GA4/Conversion Tracking architecture, and clear technical documentation for non-technical stakeholders.',
    highlights: [
      'Inspect live client DOM and dataLayer structures to resolve conversion discrepancies across JavaScript and HTML codebases.',
      'Design and verify Google Tag Manager, Google Analytics 4, and Google Ads Conversion Tracking architectures.',
      'Write clear implementation guides and troubleshooting documentation for business owners and agency developers.',
    ],
  },
  {
    id: 'rackspace',
    organization: 'Rackspace',
    role: 'Data Engineer',
    period: 'Jun 2023 to Feb 2024',
    location: 'Ho Chi Minh City, Viet Nam',
    summary:
      'Enterprise cloud data architectures, automated batch ingestion workflows from SAP and Oracle DMS, legacy system migrations, and interactive BI reporting prototypes.',
    highlights: [
      'Engineered Bronze, Silver, and Gold Medallion tables for enterprise analytical reporting.',
      'Automated batch ingestion pipelines extracting operational records from SAP and Oracle DMS.',
      'Migrated legacy SAP scripts to cloud analytical engines with 100% data integrity verification and interactive BI prototypes.',
    ],
  },
  {
    id: 'vietbando',
    organization: 'Vietbando',
    role: 'Web Developer',
    period: 'Apr 2021 to Oct 2021',
    location: 'Ho Chi Minh City, Viet Nam',
    summary:
      'Full-stack React.js video analysis web application, computer vision model integration, and custom video-frame search.',
    highlights: [
      'Developed a React.js interface for uploading footage, scrubbing frame detections, and querying metadata.',
      'Integrated YOLO object detection and ResNet re-identification pipelines on Market-1501 and Duke MTMC datasets.',
      'Connected natural-language query parsing to indexed frame metadata for fast video segment retrieval.',
    ],
  },
];

export const EDUCATION_ITEM: EducationItem = {
  institution: 'VNUHCM - University of Science',
  degree: 'Bachelor of Information Technology (Computer Science)',
  period: '2018 to 2022',
  location: 'Viet Nam',
};

export const CONTACT_DETAILS = {
  email: 'minhquynh0317@gmail.com',
  emailHref: 'mailto:minhquynh0317@gmail.com',
  phoneDisplay: '(+60) 111-160-2448',
  phoneHref: 'tel:+601111602448',
  linkedinDisplay: 'linkedin.com/in/minh-vo-ngoc',
  linkedinUrl: 'https://linkedin.com/in/minh-vo-ngoc',
  githubDisplay: 'github.com/MeinHserhT',
  githubUrl: 'https://github.com/MeinHserhT',
  location: 'Kuala Lumpur, Malaysia',
};

export function filterArchiveItems(
  items: ArchiveItem[],
  category: string
): ArchiveItem[] {
  if (!category || category === 'All') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function collectAllVisibleStrings(): string[] {
  const strings: string[] = [
    HERO_CONTENT.name,
    HERO_CONTENT.headline,
    HERO_CONTENT.subheadline,
    HERO_CONTENT.location,
    HERO_CONTENT.currentFocus,
    HERO_CONTENT.primaryCta,
    HERO_CONTENT.secondaryCta,
    EDUCATION_ITEM.institution,
    EDUCATION_ITEM.degree,
    EDUCATION_ITEM.period,
    EDUCATION_ITEM.location,
    CONTACT_DETAILS.email,
    CONTACT_DETAILS.phoneDisplay,
    CONTACT_DETAILS.linkedinDisplay,
    CONTACT_DETAILS.githubDisplay,
    CONTACT_DETAILS.location,
  ];

  for (const p of FEATURED_PROJECTS) {
    strings.push(p.title, p.period, p.summary, p.liveCta, ...p.stack, ...p.highlights);
    if (p.repoCta) strings.push(p.repoCta);
  }
  for (const c of CAPABILITY_GROUPS) {
    strings.push(c.category, c.description, ...c.skills);
  }
  for (const a of ARCHIVE_ITEMS) {
    strings.push(a.title, a.organization, a.period, a.category, a.summary, ...a.technologies);
  }
  for (const e of EXPERIENCE_ITEMS) {
    strings.push(e.organization, e.role, e.period, e.location, e.summary, ...e.highlights);
  }

  return strings;
}

export function auditCopyCompliance(texts: string[]): {
  hasEmDash: boolean;
  emDashMatches: string[];
  buzzwordMatches: string[];
} {
  const emDashMatches: string[] = [];
  const buzzwordMatches: string[] = [];

  for (const text of texts) {
    if (text.includes('\u2014')) {
      emDashMatches.push(text);
    }
    const lower = text.toLowerCase();
    for (const word of BANNED_BUZZWORDS) {
      if (lower.includes(word.toLowerCase())) {
        buzzwordMatches.push(`${word} in "${text}"`);
      }
    }
  }

  return {
    hasEmDash: emDashMatches.length > 0,
    emDashMatches,
    buzzwordMatches,
  };
}
