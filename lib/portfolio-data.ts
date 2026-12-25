import type { ProjectSlug } from './i18n-routes.ts';

export type Locale = 'en' | 'vi';

export interface FeaturedProject {
  id: ProjectSlug;
  slug: ProjectSlug;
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
  imageAlt: string;
}

export interface CapabilityGroup {
  id: string;
  index: string;
  category: string;
  skills: string[];
  description: string;
}

export interface ToolingItem {
  id: string;
  index: string;
  title: string;
  meta: string;
  summary: string;
  highlights: string[];
  technologies: string[];
  caseStudySlug?: ProjectSlug;
  repoUrl?: string;
  ctaLabel: string;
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

export interface PortfolioContent {
  meta: {
    title: string;
    description: string;
  };
  nav: {
    primaryLabel: string;
    mobileLabel: string;
    skipToContent: string;
    links: {
      projects: string;
      trackingLab: string;
      capabilities: string;
      experience: string;
      contact: string;
    };
    themeTooltip: string;
    themeAriaLabel: string;
    languageTooltip: string;
    languageAriaLabel: string;
    menuButtonLabel: string;
    closeButtonLabel: string;
    openMenuLabel: string;
    closeMenuLabel: string;
  };
  hero: {
    name: string;
    headline: string;
    subheadline: string;
    location: string;
    currentFocus: string;
    primaryCta: string;
    secondaryCta: string;
  };
  projectsSection: {
    title: string;
    description: string;
    opensInNewTab: string;
    imageLoadingLabel: string;
    imageErrorLabel: string;
    readCaseStudy: string;
    openCaseStudyAriaPrefix: string;
    items: FeaturedProject[];
  };
  trackingLabSection: {
    title: string;
    description: string;
  };
  capabilitiesSection: {
    title: string;
    description: string;
    items: CapabilityGroup[];
  };
  toolingSection: {
    title: string;
    description: string;
    items: ToolingItem[];
  };
  experienceSection: {
    title: string;
    description: string;
    educationHeading: string;
    printCvLabel: string;
    items: ExperienceItem[];
    education: EducationItem;
  };
  contactSection: {
    title: string;
    description: string;
    locationBadge: string;
    pauseSceneLabel: string;
    playSceneLabel: string;
    printCvLabel: string;
    copyEmailLabel: string;
    emailCopiedLabel: string;
    copyEmailAriaLabel: string;
    emailCopiedAnnouncement: string;
    labels: {
      email: string;
      phone: string;
      linkedin: string;
      github: string;
    };
  };
  caseStudyUi: {
    backToPortfolio: string;
    overviewLabel: string;
    roleLabel: string;
    periodLabel: string;
    stackLabel: string;
    problemHeading: string;
    architectureHeading: string;
    decisionsHeading: string;
    highlightsHeading: string;
    nextCaseStudyLabel: string;
    tryTrackingLabLabel: string;
  };
  backToTopLabel: string;
}

export const HERO_CONTENT = {
  name: 'Vo Ngoc Minh',
  headline: 'Technical Consultant & Web Developer',
  subheadline:
    'Supporting Google Ads at TDCX in Kuala Lumpur. I audit client tracking architectures and build full-stack web applications with Next.js, React, and TypeScript.',
  location: 'Kuala Lumpur, Malaysia',
  currentFocus: 'TDCX (Google Project) · Web Applications & Tracking Architecture',
  primaryCta: 'View selected work',
  secondaryCta: 'Start a conversation',
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'tabflow',
    slug: 'tabflow',
    index: '01',
    title: 'TabFlow (SaveTab)',
    period: '2026 · Web Application',
    stack: ['Next.js', 'React', 'TypeScript', '@dnd-kit', 'Zustand', 'Firebase'],
    summary:
      'A Kanban board for tabs you refuse to close, before your laptop fan takes flight.',
    highlights: [
      'Drag tabs across color-coded columns with mouse, touch, or keyboard via @dnd-kit',
      'Server routes auto-group links by domain and YouTube channel, with video durations and CJK title translation',
      'Local-first guest mode with bulk URL paste, Chrome bookmarks.html import, undo stack, and optional Firebase sync',
    ],
    liveUrl: 'https://savetab.vercel.app/',
    liveCta: 'Open TabFlow',
    repoUrl: 'https://github.com/MeinHserhT/savetab',
    repoCta: 'View Source',
    imagePath: '/assets/projects/tabflow.webp',
    imageAlt:
      'TabFlow board with three saved tab groups, links sub-grouped by domain, and YouTube videos showing their durations',
  },
  {
    id: 'xiangqi',
    slug: 'xiangqi',
    index: '02',
    title: 'Cờ Tướng - Xiangqi Master',
    period: '2026 · Real-Time Multiplayer Game',
    stack: ['Next.js', 'React', 'TypeScript', 'WebSockets', 'Firebase'],
    summary:
      'Online Xiangqi and Mystery Chess, so you can blunder your chariot without flipping a real table.',
    highlights: [
      'Full Xiangqi rule validation (flying general, 3-fold perpetual check) plus 30-piece face-down Mystery Chess',
      'Dedicated WebSocket server for ranked Elo queues, 6-character friend rooms, spectator mode, and 2-player local play',
      '4-level AI bot, opening guides, FEN export, 4 board styles, and Firebase saves for separate Standard & Jieqi ratings',
    ],
    liveUrl: 'https://cotuongonl.vercel.app/',
    liveCta: 'Play Xiangqi Master',
    repoUrl: 'https://github.com/MeinHserhT/cotuongonl',
    repoCta: 'View Source',
    imagePath: '/assets/projects/xiangqi.webp',
    imageAlt:
      'Xiangqi Master board at the start of a game against the medium AI, with the Elo and game mode panel on the right',
  },
];

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    id: 'web-development',
    index: '01',
    category: 'Web Development',
    skills: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'WebSockets'],
    description:
      'Interactive web applications with disciplined state management, SSR/SEO routing, responsive layouts, and live DOM debugging.',
  },
  {
    id: 'technical-consulting',
    index: '02',
    category: 'Technical Consulting',
    skills: ['Google Ads', 'GTM', 'GA4', 'Consent Mode v2', 'Tag Auditing'],
    description:
      'End-to-end tag auditing, conversion tracking setups, dataLayer diagnostics, and clear troubleshooting guides for clients and devs.',
  },
  {
    id: 'ai-workflow-automation',
    index: '03',
    category: 'AI Workflow Tools',
    skills: ['AI Agent Tooling', 'Bookmarklets', 'DOM Scripts', 'Workflow Automation'],
    description:
      'Shipping zero-install browser utilities and reusable AI coding skills that eliminate repetitive QA, note-taking, and tag lookups.',
  },
];

export const TOOLING_ITEMS: ToolingItem[] = [
  {
    id: 'omnitool',
    index: '01',
    title: 'Omnitool: AI-Assisted Support & Tag Tooling',
    meta: 'TDCX / Google Project · 2024 to Present',
    summary:
      'Zero-install browser scripts built to cut repetitive Google Ads support workflows and inspect live client tracking setups directly on the page.',
    highlights: [
      'Live scanner for GTM, GA4, and Google Ads tag IDs across client DOMs and dataLayer queues',
      'Case-note builder with business-day follow-up scheduling and one-click QA form autofill',
      'Runs 100% client-side with zero external telemetry so client data never leaves the browser session',
    ],
    technologies: ['JavaScript', 'Bookmarklets', 'DOM Inspection', 'GTM / GA4'],
    caseStudySlug: 'omnitool',
    ctaLabel: 'Read case study',
  },
  {
    id: 'mein-suite',
    index: '02',
    title: 'mein-suite: AI Coding Agent Plugin Suite',
    meta: 'Open Source · 2026',
    summary:
      'A personal, tightly distilled 6-skill plugin suite for Antigravity and Claude Code covering engineering workflow, UI craft, SEO/security audits, and shipping operations.',
    highlights: [
      'Compact 1.4 KB routing layer that activates only the 1–2 relevant skills per task to protect context windows',
      'Encodes repeatable checklists for TypeScript verification, WCAG 2.2 AA, security hardening, and staged rollouts',
      'Idempotent cross-platform Bash and PowerShell installers reusable across every local repository',
    ],
    technologies: ['Agent Skills', 'Python', 'Bash / PowerShell', 'Audit Checklists'],
    repoUrl: 'https://github.com/MeinHserhT/mein-suite',
    ctaLabel: 'View on GitHub',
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
      'Design and verify Google Tag Manager, Google Analytics 4, Consent Mode v2, and Google Ads Conversion Tracking architectures.',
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
  timezone: 'MYT · UTC+8',
  copyrightYear: 2026,
};

export const PORTFOLIO_COPY: Record<Locale, PortfolioContent> = {
  en: {
    meta: {
      title: 'Vo Ngoc Minh - Technical Consultant & Web Developer',
      description:
        'Portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer in Kuala Lumpur, featuring Next.js applications, an interactive Google Ads/GA4 tracking audit lab, and engineering case studies.',
    },
    nav: {
      primaryLabel: 'Primary navigation',
      mobileLabel: 'Mobile navigation',
      skipToContent: 'Skip to main content',
      links: {
        projects: 'Projects',
        trackingLab: 'Tracking Lab',
        capabilities: 'Capabilities',
        experience: 'Experience',
        contact: 'Contact',
      },
      themeTooltip: 'Switch light or dark theme',
      themeAriaLabel: 'Toggle light or dark theme',
      languageTooltip: 'Chuyển sang Tiếng Việt',
      languageAriaLabel: 'Switch language to Vietnamese (current: English)',
      menuButtonLabel: 'Menu',
      closeButtonLabel: 'Close',
      openMenuLabel: 'Open navigation menu',
      closeMenuLabel: 'Close navigation menu',
    },
    hero: HERO_CONTENT,
    projectsSection: {
      title: 'A tab organizer and a real-time Xiangqi game',
      description:
        'Both are TypeScript Next.js apps I built and deployed in 2026. Click any preview or open a case study to inspect the architecture.',
      opensInNewTab: 'opens in new tab',
      imageLoadingLabel: 'Loading project screenshot',
      imageErrorLabel: 'Project preview could not be loaded.',
      readCaseStudy: 'Read Case Study',
      openCaseStudyAriaPrefix: 'Read architecture case study for',
      items: FEATURED_PROJECTS,
    },
    trackingLabSection: {
      title: 'Interactive Tracking & dataLayer Audit Lab',
      description:
        'Trigger a sample checkout funnel, inspect live window.dataLayer payloads, and toggle fixes for the exact Google Ads and GA4 issues I debug every day.',
    },
    capabilitiesSection: {
      title: 'Front-end builds, conversion tracking, and browser automation',
      description:
        'The three kinds of work I do most, from shipping TypeScript React apps to debugging live conversion tags.',
      items: CAPABILITY_GROUPS,
    },
    toolingSection: {
      title: 'Support tooling and open-source agent workflows',
      description:
        'Lightweight browser diagnostics built for real support operations alongside reusable AI agent skills published on GitHub.',
      items: TOOLING_ITEMS,
    },
    experienceSection: {
      title: 'Three roles across Kuala Lumpur and Ho Chi Minh City',
      description:
        'Technical consulting for Google Ads clients, enterprise data engineering, and an early web developer role.',
      educationHeading: 'Education',
      printCvLabel: 'Print / Save CV',
      items: EXPERIENCE_ITEMS,
      education: EDUCATION_ITEM,
    },
    contactSection: {
      title: 'Hiring for a web or tracking role? Send a message.',
      description:
        'Email is the quickest way to reach me, or connect on GitHub and LinkedIn.',
      locationBadge: `Based in ${CONTACT_DETAILS.location} (${CONTACT_DETAILS.timezone})`,
      pauseSceneLabel: 'Pause scene',
      playSceneLabel: 'Play scene',
      printCvLabel: 'Print / Save CV',
      copyEmailLabel: 'Copy',
      emailCopiedLabel: 'Copied',
      copyEmailAriaLabel: 'Copy email address to clipboard',
      emailCopiedAnnouncement: 'Email address copied to clipboard.',
      labels: {
        email: 'Email',
        phone: 'Phone',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
    },
    caseStudyUi: {
      backToPortfolio: 'Back to portfolio',
      overviewLabel: 'Case Study',
      roleLabel: 'Role',
      periodLabel: 'Timeline',
      stackLabel: 'Stack',
      problemHeading: 'Problem & Context',
      architectureHeading: 'System Architecture',
      decisionsHeading: 'Key Engineering Decisions & Trade-offs',
      highlightsHeading: 'Shipped Capabilities',
      nextCaseStudyLabel: 'Next case study',
      tryTrackingLabLabel: 'Try the Interactive Tracking Lab',
    },
    backToTopLabel: 'Back to top',
  },
  vi: {
    meta: {
      title: 'Võ Ngọc Minh - Tư vấn Kỹ thuật & Lập trình Web',
      description:
        'Hồ sơ công việc của Võ Ngọc Minh, Chuyên viên Tư vấn Kỹ thuật và Lập trình Web tại Kuala Lumpur: ứng dụng Next.js TypeScript, phòng kiểm toán tracking Google Ads/GA4 tương tác và phân tích kiến trúc dự án.',
    },
    nav: {
      primaryLabel: 'Điều hướng chính',
      mobileLabel: 'Menu di động',
      skipToContent: 'Chuyển tới nội dung chính',
      links: {
        projects: 'Dự án',
        trackingLab: 'Tracking Lab',
        capabilities: 'Chuyên môn',
        experience: 'Kinh nghiệm',
        contact: 'Liên hệ',
      },
      themeTooltip: 'Đổi giao diện sáng hoặc tối',
      themeAriaLabel: 'Chuyển giao diện sáng hoặc tối',
      languageTooltip: 'Switch to English',
      languageAriaLabel: 'Chuyển ngôn ngữ sang tiếng Anh (hiện tại: Tiếng Việt)',
      menuButtonLabel: 'Menu',
      closeButtonLabel: 'Đóng',
      openMenuLabel: 'Mở menu điều hướng',
      closeMenuLabel: 'Đóng menu điều hướng',
    },
    hero: {
      name: 'Võ Ngọc Minh',
      headline: 'Tư vấn Kỹ thuật & Lập trình Web',
      subheadline:
        'Mình hỗ trợ kỹ thuật Google Ads tại TDCX Kuala Lumpur, kiểm toán kiến trúc tracking và xây dựng ứng dụng web bằng Next.js, React và TypeScript.',
      location: 'Kuala Lumpur, Malaysia',
      currentFocus: 'TDCX (Dự án Google) · Ứng dụng Web & Hệ thống Tracking',
      primaryCta: 'Xem dự án tiêu biểu',
      secondaryCta: 'Gửi tin nhắn',
    },
    projectsSection: {
      title: 'Một trình quản lý tab và một bàn cờ tướng trực tuyến',
      description:
        'Cả hai đều là ứng dụng Next.js TypeScript mình tự xây dựng và triển khai năm 2026. Bấm vào ảnh hoặc mở Case Study để xem chi tiết kiến trúc.',
      opensInNewTab: 'mở trong tab mới',
      imageLoadingLabel: 'Đang tải ảnh chụp dự án',
      imageErrorLabel: 'Không thể tải ảnh xem trước dự án.',
      readCaseStudy: 'Xem Case Study',
      openCaseStudyAriaPrefix: 'Đọc bài phân tích kiến trúc của',
      items: [
        {
          id: 'tabflow',
          slug: 'tabflow',
          index: '01',
          title: 'TabFlow (SaveTab)',
          period: '2026 · Ứng dụng web',
          stack: ['Next.js', 'React', 'TypeScript', '@dnd-kit', 'Zustand', 'Firebase'],
          summary:
            'Bảng Kanban gom đống tab bạn nhất quyết không tắt, trước khi quạt laptop kịp cất cánh.',
          highlights: [
            'Kéo thả tab qua các cột màu bằng chuột, cảm ứng hoặc bàn phím với @dnd-kit',
            'API phía server tự gom link theo tên miền và kênh YouTube, kèm thời lượng video và dịch nhanh tiêu đề Trung, Nhật, Hàn',
            'Chế độ dùng ngay local-first hỗ trợ dán hàng loạt URL, nhập Chrome bookmarks.html, hoàn tác và đồng bộ Firebase',
          ],
          liveUrl: 'https://savetab.vercel.app/',
          liveCta: 'Mở TabFlow',
          repoUrl: 'https://github.com/MeinHserhT/savetab',
          repoCta: 'Xem mã nguồn',
          imagePath: '/assets/projects/tabflow.webp',
          imageAlt:
            'Bảng TabFlow với ba nhóm tab đã lưu, liên kết gom theo tên miền và danh sách video YouTube kèm thời lượng',
        },
        {
          id: 'xiangqi',
          slug: 'xiangqi',
          index: '02',
          title: 'Cờ Tướng - Xiangqi Master',
          period: '2026 · Cờ trực tuyến thời gian thực',
          stack: ['Next.js', 'React', 'TypeScript', 'WebSockets', 'Firebase'],
          summary:
            'Cờ Tướng và Cờ Úp trực tuyến, để lỡ mất con Xe cũng không ai phải lật bàn trà đá.',
          highlights: [
            'Bộ kiểm tra luật Cờ Ngửa chuẩn (lộ mặt tướng, trường chiếu 3 lần) cùng Cờ Úp 30 quân úp ngẫu nhiên',
            'Máy chủ WebSocket tách rời phục vụ ghép trận Elo, phòng riêng 6 ký tự, chế độ khán giả và đánh 2 người cùng máy',
            'Máy 4 cấp độ, cẩm nang khai cuộc, xuất FEN, 4 bàn cờ và lưu Firebase tách riêng điểm Elo Cờ Ngửa & Cờ Úp',
          ],
          liveUrl: 'https://cotuongonl.vercel.app/',
          liveCta: 'Chơi Cờ Tướng',
          repoUrl: 'https://github.com/MeinHserhT/cotuongonl',
          repoCta: 'Xem mã nguồn',
          imagePath: '/assets/projects/xiangqi.webp',
          imageAlt:
            'Bàn cờ Xiangqi Master ở đầu ván đấu với máy cấp độ trung bình, bên phải là bảng Elo và chọn chế độ chơi',
        },
      ],
    },
    trackingLabSection: {
      title: 'Phòng kiểm toán Tracking & dataLayer tương tác',
      description:
        'Bấm thử luồng mua hàng mẫu, soi trực tiếp payload window.dataLayer và bật bản vá cho đúng những lỗi Google Ads, GA4 mình xử lý mỗi ngày.',
    },
    capabilitiesSection: {
      title: 'Lập trình web, đo lường chuyển đổi và tự động hóa trình duyệt',
      description:
        'Ba mảng công việc mình làm nhiều nhất, từ dựng ứng dụng React TypeScript đến gỡ lỗi thẻ đo lường trên web thật.',
      items: [
        {
          id: 'web-development',
          index: '01',
          category: 'Phát triển Web',
          skills: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'WebSockets'],
          description:
            'Xây dựng ứng dụng web tương tác với quản lý trạng thái rõ ràng, định tuyến SSR/SEO chuẩn và gỡ lỗi DOM trực tiếp.',
        },
        {
          id: 'technical-consulting',
          index: '02',
          category: 'Tư vấn & Tracking',
          skills: ['Google Ads', 'GTM', 'GA4', 'Consent Mode v2', 'Debug thẻ'],
          description:
            'Kiểm toán thẻ đo lường, thiết lập tracking chuyển đổi, chẩn đoán dataLayer và viết hướng dẫn gỡ lỗi dễ hiểu.',
        },
        {
          id: 'ai-workflow-automation',
          index: '03',
          category: 'Tự động hóa AI',
          skills: ['AI Agent Tooling', 'Bookmarklets', 'DOM Scripts', 'Tự động hóa'],
          description:
            'Xây dựng công cụ trình duyệt không cần cài đặt và bộ skill tái sử dụng cho AI agent để giảm thao tác lặp lại.',
        },
      ],
    },
    toolingSection: {
      title: 'Công cụ hỗ trợ nội bộ và bộ quy trình AI mã nguồn mở',
      description:
        'Công cụ chẩn đoán gọn nhẹ trên trình duyệt phục vụ vận hành hỗ trợ cùng bộ skill AI coding agent công khai trên GitHub.',
      items: [
        {
          id: 'omnitool',
          index: '01',
          title: 'Omnitool: Bộ công cụ hỗ trợ & quét thẻ với AI',
          meta: 'TDCX / Dự án Google · 2024 đến nay',
          summary:
            'Các script trình duyệt không cần cài đặt giúp rút ngắn thao tác lặp lại trong hỗ trợ Google Ads và kiểm tra trực tiếp hệ thống thẻ của khách hàng.',
          highlights: [
            'Quét nhanh mã thẻ GTM, GA4 và Google Ads ngay trên DOM và hàng đợi dataLayer của trang thật',
            'Tạo ghi chú case kèm tính lịch hẹn theo ngày làm việc và điền nhanh biểu mẫu QA một chạm',
            'Chạy 100% phía trình duyệt, không gửi dữ liệu ra máy chủ ngoài để giữ trọn quyền riêng tư khách hàng',
          ],
          technologies: ['JavaScript', 'Bookmarklets', 'DOM Inspection', 'GTM / GA4'],
          caseStudySlug: 'omnitool',
          ctaLabel: 'Xem Case Study',
        },
        {
          id: 'mein-suite',
          index: '02',
          title: 'mein-suite: Bộ plugin cho AI Coding Agent',
          meta: 'Mã nguồn mở · 2026',
          summary:
            'Bộ 6 skill tinh gọn cho Antigravity và Claude Code bao phủ quy trình kỹ thuật tối giản, thiết kế giao diện, kiểm toán SEO/bảo mật và vận hành phát hành.',
          highlights: [
            'Tầng điều phối gọn 1.4 KB chỉ nạp đúng 1–2 skill cần thiết cho từng tác vụ để giữ ngữ cảnh sạch',
            'Đóng gói sẵn checklist kiểm chứng TypeScript, chuẩn WCAG 2.2 AA, bảo mật web và quy trình rollback',
            'Script cài đặt idempotent cho cả Bash và PowerShell, dùng chung tức thì cho mọi dự án trên máy',
          ],
          technologies: ['Agent Skills', 'Python', 'Bash / PowerShell', 'Audit Checklists'],
          repoUrl: 'https://github.com/MeinHserhT/mein-suite',
          ctaLabel: 'Xem trên GitHub',
        },
      ],
    },
    experienceSection: {
      title: 'Ba chặng đường làm việc tại Kuala Lumpur và TP. Hồ Chí Minh',
      description:
        'Tư vấn kỹ thuật cho khách hàng Google Ads, kỹ sư dữ liệu doanh nghiệp và lập trình viên web.',
      educationHeading: 'Học vấn',
      printCvLabel: 'In / Lưu CV (PDF)',
      items: [
        {
          id: 'tdcx',
          organization: 'TDCX (Dự án Google)',
          role: 'Chuyên viên Giải pháp Kỹ thuật',
          period: '02/2024 đến nay',
          location: 'Kuala Lumpur, Malaysia',
          summary:
            'Hỗ trợ kỹ thuật và viết giải pháp JavaScript/HTML cho khách hàng Google Ads, thiết kế hệ thống GTM/GA4/Conversion Tracking trọn gói và viết tài liệu dễ hiểu cho cả phía kinh doanh lẫn kỹ thuật.',
          highlights: [
            'Kiểm tra trực tiếp cấu trúc DOM và dataLayer trên website khách hàng để xử lý sai lệch chuyển đổi.',
            'Thiết kế và kiểm chứng cấu trúc đo lường trên Google Tag Manager, Google Analytics 4, Consent Mode v2 và Google Ads Conversion Tracking.',
            'Viết hướng dẫn triển khai và tài liệu gỡ lỗi rõ ràng cho chủ doanh nghiệp và lập trình viên phía agency.',
          ],
        },
        {
          id: 'rackspace',
          organization: 'Rackspace',
          role: 'Kỹ sư Dữ liệu (Data Engineer)',
          period: '06/2023 đến 02/2024',
          location: 'TP. Hồ Chí Minh, Việt Nam',
          summary:
            'Thiết kế kiến trúc dữ liệu đám mây cho doanh nghiệp, tự động hóa nạp dữ liệu từ SAP và Oracle DMS, chuyển đổi hệ thống cũ và dựng báo cáo BI mẫu.',
          highlights: [
            'Xây dựng các lớp bảng Bronze, Silver và Gold theo chuẩn Medallion phục vụ báo cáo phân tích doanh nghiệp.',
            'Tự động hóa pipeline thu thập dữ liệu vận hành theo lô từ SAP và Oracle DMS.',
            'Chuyển đổi script SAP cũ sang hệ thống phân tích đám mây với kiểm chứng toàn vẹn 100% và báo cáo BI tương tác.',
          ],
        },
        {
          id: 'vietbando',
          organization: 'Vietbando',
          role: 'Lập trình viên Web',
          period: '04/2021 đến 10/2021',
          location: 'TP. Hồ Chí Minh, Việt Nam',
          summary:
            'Phát triển ứng dụng web phân tích video bằng React.js, tích hợp mô hình thị giác máy tính và tìm kiếm khung hình tùy chỉnh.',
          highlights: [
            'Phát triển giao diện React.js để tải video, xem từng khung hình nhận diện và truy vấn siêu dữ liệu.',
            'Tích hợp pipeline phát hiện vật thể YOLO và tái nhận dạng ResNet trên tập dữ liệu Market-1501 và Duke MTMC.',
            'Kết nối bộ phân tích câu truy vấn tự nhiên với chỉ mục khung hình để tìm nhanh đoạn video cần xem.',
          ],
        },
      ],
      education: {
        institution: 'ĐH Khoa học Tự nhiên - ĐHQG TP.HCM',
        degree: 'Cử nhân Công nghệ Thông tin (Khoa học Máy tính)',
        period: '2018 đến 2022',
        location: 'Việt Nam',
      },
    },
    contactSection: {
      title: 'Đang tìm người cho vị trí web hoặc tracking? Gửi tin nhắn cho mình.',
      description:
        'Email là cách liên hệ nhanh nhất, hoặc kết nối trực tiếp qua GitHub và LinkedIn.',
      locationBadge: `${CONTACT_DETAILS.location} (${CONTACT_DETAILS.timezone})`,
      pauseSceneLabel: 'Tạm dừng cảnh',
      playSceneLabel: 'Chạy cảnh',
      printCvLabel: 'In / Lưu CV (PDF)',
      copyEmailLabel: 'Sao chép',
      emailCopiedLabel: 'Đã sao chép',
      copyEmailAriaLabel: 'Sao chép địa chỉ email vào bộ nhớ tạm',
      emailCopiedAnnouncement: 'Đã sao chép địa chỉ email vào bộ nhớ tạm.',
      labels: {
        email: 'Email',
        phone: 'Điện thoại',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
    },
    caseStudyUi: {
      backToPortfolio: 'Quay lại hồ sơ',
      overviewLabel: 'Phân tích kỹ thuật',
      roleLabel: 'Vai trò',
      periodLabel: 'Thời gian',
      stackLabel: 'Công nghệ',
      problemHeading: 'Bài toán & Bối cảnh',
      architectureHeading: 'Kiến trúc hệ thống',
      decisionsHeading: 'Quyết định kỹ thuật & Đánh đổi',
      highlightsHeading: 'Tính năng & Kết quả triển khai',
      nextCaseStudyLabel: 'Bài phân tích tiếp theo',
      tryTrackingLabLabel: 'Mở phòng Tracking Audit Lab tương tác',
    },
    backToTopLabel: 'Lên đầu trang',
  },
};
