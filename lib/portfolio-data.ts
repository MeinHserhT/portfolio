export type Locale = 'en' | 'vi';

export type ArchiveCategory =
  | 'Automation & AI'
  | 'Tracking & Web'
  | 'Data & Cloud'
  | 'Computer Vision & Web';

export type ArchiveFilter = 'All' | ArchiveCategory;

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
  imageAlt: string;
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
  category: ArchiveCategory;
  highlights: string[];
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

export interface ContactFormCopy {
  heading: string;
  nameLabel: string;
  namePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  messageLabel: string;
  messagePlaceholder: string;
  submitLabel: string;
  submittingLabel: string;
  resetLabel: string;
  directFallbackLabel: string;
  validation: {
    nameRequired: string;
    emailRequired: string;
    emailInvalid: string;
    messageRequired: string;
    messageTooShort: string;
  };
  status: {
    successTitle: string;
    successMessage: string;
    errorTitle: string;
    errorMessage: string;
  };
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
      capabilities: string;
      archive: string;
      experience: string;
      contact: string;
    };
    themeTooltip: string;
    themeAriaLabel: string;
    languageTooltip: string;
    languageAriaLabel: string;
    emailCta: string;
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
    artworkAlt: string;
    portraitAlt: string;
  };
  projectsSection: {
    title: string;
    description: string;
    opensInNewTab: string;
    imageLoadingLabel: string;
    imageErrorLabel: string;
    items: FeaturedProject[];
  };
  capabilitiesSection: {
    title: string;
    description: string;
    items: CapabilityGroup[];
  };
  archiveSection: {
    title: string;
    filterGroupLabel: string;
    categoryLabels: Record<ArchiveFilter, string>;
    showingPrefix: string;
    showingConnector: string;
    emptyState: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    resetFilterLabel: string;
    expandLabel: string;
    collapseLabel: string;
    items: ArchiveItem[];
  };
  experienceSection: {
    title: string;
    description: string;
    educationHeading: string;
    items: ExperienceItem[];
    education: EducationItem;
  };
  contactSection: {
    title: string;
    description: string;
    emailCta: string;
    copyIdle: string;
    copyCopied: string;
    copyError: string;
    copyErrorTooltip: string;
    labels: {
      email: string;
      phone: string;
      linkedin: string;
      github: string;
    };
    form: ContactFormCopy;
  };
  backToTopLabel: string;
}

export const BANNED_BUZZWORDS = [
  'ai-powered',
  'ai powered',
  'next-gen',
  'next generation',
  'revolutionary',
  'elevate',
  'empower',
  'seamless',
  'robust',
  'passionate',
  'cutting-edge',
  'cutting edge',
  'unlock',
  'craft',
  'delve',
  'synergy',
  'solutions-driven',
  'game-changer',
  'ultimate',
  'effortless',
  'reimagined',
  'world-class',
  'industry-leading',
] as const;

export const HERO_CONTENT = {
  name: 'Vo Ngoc Minh',
  headline: 'Technical Consultant & Web Developer',
  subheadline:
    'Supporting Google Ads at TDCX in Kuala Lumpur. I debug client tracking architectures and build web applications with Next.js, React, and JavaScript.',
  location: 'Kuala Lumpur, Malaysia',
  currentFocus: 'TDCX (Google Project) · Web Applications & Tracking Architecture',
  primaryCta: 'View selected work',
  secondaryCta: 'Start a conversation',
};

export const FEATURED_PROJECTS: FeaturedProject[] = [
  {
    id: 'tabflow',
    index: '01',
    title: 'TabFlow (SaveTab)',
    period: '2026 · Web Application',
    stack: ['Next.js', 'React', 'JavaScript'],
    summary:
      'For anyone with 87 open browser tabs who swears they will read them later. TabFlow turns tab chaos into a color-coded Kanban board so you can finally close those tabs without losing your links (or your RAM).',
    highlights: [
      'Drag and drop tabs across color-coded columns with mouse, touch, or keyboard, or drop a tab to start a new group',
      'Auto-groups links from the same site and YouTube channel with thumbnails, video durations, and quick CJK title translation',
      'Paste a pile of URLs or drop a Chrome bookmarks.html file, undo accidental deletes, and stay local or sync across devices with Firebase',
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
    index: '02',
    title: 'Cờ Tướng - Xiangqi Master',
    period: '2026 · Online Board Game',
    stack: ['Next.js', 'React', 'JavaScript'],
    summary:
      'Play Chinese Chess (Xiangqi) and Mystery Chess (Jieqi) online without flipping a wooden table in public. Queue for ranked Elo games, open a private room for friends, or lose to the 4-level bot in peace.',
    highlights: [
      'Classic Xiangqi with real rules (flying-general checks and 3-fold perpetual-check detection so nobody stalls forever) plus Jieqi where 30 face-down pieces flip on their first move',
      'Ranked Elo matchmaking, 6-character private rooms for friends, free spectator mode for backseat coaching, and 2-player local play with auto-flip',
      'A 4-level bot from warm-up to humbling, classic opening guides, FEN copy, 4 board styles, and Firebase saves for games you swear you were about to win',
    ],
    liveUrl: 'https://cotuongonl.vercel.app/',
    liveCta: 'Play Xiangqi Master',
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
    skills: ['Next.js', 'React', 'JavaScript', 'HTML/CSS'],
    description:
      'Interactive web apps with clean state management, responsive layouts, and DOM debugging.',
  },
  {
    id: 'technical-consulting',
    index: '02',
    category: 'Technical Consulting',
    skills: ['Google Ads', 'GTM', 'GA4', 'Tag Auditing'],
    description:
      'Tag auditing, conversion tracking setups, and clear troubleshooting guides for clients and devs.',
  },
  {
    id: 'ai-workflow-automation',
    index: '03',
    category: 'AI Workflow Tools',
    skills: ['AI Coding', 'Bookmarklets', 'DOM Scripts'],
    description:
      'Shipping browser tools with AI assistants to automate notes, autofill, and tag lookups.',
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
    highlights: [
      'Small browser scripts built with AI assistants to cut repetitive support tasks',
      'Case-note helper with follow-up scheduling and quick QA form autofill',
      'GTM, GA4, and Google Ads tag scanner plus a live team availability view',
    ],
    technologies: ['JavaScript', 'Bookmarklets'],
  },
  {
    id: 'google-ads-tracking',
    index: '02',
    title: 'Google Ads & Web Tracking Implementations',
    organization: 'TDCX / Google Project',
    period: '2024 to Present',
    category: 'Tracking & Web',
    highlights: [
      'Debugged JavaScript and HTML tracking issues on live client sites',
      'Set up and verified privacy-compliant GTM, GA4, and Google Ads conversion tags',
    ],
    technologies: ['JavaScript', 'HTML', 'GTM', 'GA4', 'Google Ads'],
  },
  {
    id: 'azure-synapse-pipeline',
    index: '03',
    title: 'Cloud Data Pipelines & SAP Migration',
    organization: 'Rackspace',
    period: '2023 to 2024',
    category: 'Data & Cloud',
    highlights: [
      'Built cloud data pipelines using Medallion layers for BI reporting',
      'Automated batch ingestion from SAP and Oracle DMS',
      'Migrated legacy SAP queries to cloud engines and verified data parity',
    ],
    technologies: ['Medallion Architecture', 'SAP Migration', 'Oracle DMS', 'BI Reporting'],
  },
  {
    id: 'video-search-cv',
    index: '04',
    title: 'Video Search & Computer Vision Web App',
    organization: 'Vietbando',
    period: '2021',
    category: 'Computer Vision & Web',
    highlights: [
      'Built a React.js web app for uploading footage and reviewing frame detections',
      'Connected YOLO and ResNet models to natural-language metadata search',
    ],
    technologies: ['React.js', 'JavaScript', 'YOLO', 'ResNet'],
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

export const PORTFOLIO_COPY: Record<Locale, PortfolioContent> = {
  en: {
    meta: {
      title: 'Vo Ngoc Minh - Technical Consultant & Web Developer',
      description:
        'Portfolio of Vo Ngoc Minh, Technical Consultant and Web Developer in Kuala Lumpur, covering Next.js applications, Google Ads conversion tracking, and browser tooling.',
    },
    nav: {
      primaryLabel: 'Primary navigation',
      mobileLabel: 'Mobile navigation',
      skipToContent: 'Skip to main content',
      links: {
        projects: 'Projects',
        capabilities: 'Capabilities',
        archive: 'Archive',
        experience: 'Experience',
        contact: 'Contact',
      },
      themeTooltip: 'Switch light or dark theme',
      themeAriaLabel: 'Toggle light or dark theme',
      languageTooltip: 'Chuyển sang Tiếng Việt',
      languageAriaLabel: 'Switch language to Vietnamese (current: English)',
      emailCta: 'Email Minh',
      menuButtonLabel: 'Menu',
      closeButtonLabel: 'Close',
      openMenuLabel: 'Open navigation menu',
      closeMenuLabel: 'Close navigation menu',
    },
    hero: {
      ...HERO_CONTENT,
      artworkAlt: 'Dark architectural slate planes lit by a thin vermilion edge line',
      portraitAlt: 'Dark architectural slate planes lit by a thin vermilion edge line',
    },
    projectsSection: {
      title: 'A tab organizer and a real-time Xiangqi game',
      description:
        'Both are Next.js apps I built and deployed in 2026. The screenshots below are taken from the live sites.',
      opensInNewTab: 'opens in new tab',
      imageLoadingLabel: 'Loading project screenshot',
      imageErrorLabel: 'Project preview could not be loaded.',
      items: FEATURED_PROJECTS,
    },
    capabilitiesSection: {
      title: 'Front-end builds, conversion tracking, and browser automation',
      description:
        'The three kinds of work I do most, from shipping React apps to debugging tags on a live site.',
      items: CAPABILITY_GROUPS,
    },
    archiveSection: {
      title: 'Support tools, tracking setups, data pipelines, and computer vision',
      filterGroupLabel: 'Filter earlier work by domain',
      categoryLabels: {
        All: 'All',
        'Automation & AI': 'Automation & AI',
        'Tracking & Web': 'Tracking & Web',
        'Data & Cloud': 'Data & Cloud',
        'Computer Vision & Web': 'Computer Vision & Web',
      },
      showingPrefix: 'Showing',
      showingConnector: 'of',
      emptyState: 'No archive entries match this filter right now.',
      emptyStateTitle: 'No archive entries in this category',
      emptyStateDescription:
        'There are no archived entries matching the selected filter right now.',
      resetFilterLabel: 'Show all entries',
      expandLabel: 'Show details',
      collapseLabel: 'Hide details',
      items: ARCHIVE_ITEMS,
    },
    experienceSection: {
      title: 'Three roles across Kuala Lumpur and Ho Chi Minh City',
      description:
        'Technical consulting for Google Ads clients, enterprise data engineering, and an early web developer role.',
      educationHeading: 'Education',
      items: EXPERIENCE_ITEMS,
      education: EDUCATION_ITEM,
    },
    contactSection: {
      title: 'Hiring for a web or tracking role? Send a message.',
      description: `Based in ${CONTACT_DETAILS.location}. Email is quickest, or use the form to open a prefilled draft in your mail app.`,
      emailCta: 'Email Minh',
      copyIdle: 'Copy email',
      copyCopied: 'Copied',
      copyError: 'Copy failed',
      copyErrorTooltip: 'Clipboard is blocked here, use the email link instead',
      labels: {
        email: 'Email',
        phone: 'Phone',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
      form: {
        heading: 'Start a conversation',
        nameLabel: 'Name',
        namePlaceholder: 'Your name',
        emailLabel: 'Email',
        emailPlaceholder: 'you@domain.com',
        messageLabel: 'Message',
        messagePlaceholder: 'Tell me about your project, team, or role',
        submitLabel: 'Send message',
        submittingLabel: 'Preparing draft...',
        resetLabel: 'Write another message',
        directFallbackLabel: 'Open in your mail app',
        validation: {
          nameRequired: 'Enter your name so I know who is writing.',
          emailRequired: 'Enter your email address so I can reply.',
          emailInvalid: 'Enter a valid email address, such as you@domain.com.',
          messageRequired: 'Write a short message about your project or role.',
          messageTooShort: 'Add at least 10 characters so I have enough context to reply.',
        },
        status: {
          successTitle: 'Draft opened in your mail app',
          successMessage:
            'Your message is ready in a new email draft. If your mail app did not open, use the direct link below or copy the email address.',
          errorTitle: 'Could not open your mail app',
          errorMessage:
            'Your browser blocked the mail link. Copy the email address on the left and send your note directly.',
        },
      },
    },
    backToTopLabel: 'Back to top',
  },
  vi: {
    meta: {
      title: 'Võ Ngọc Minh - Tư vấn Kỹ thuật & Lập trình Web',
      description:
        'Hồ sơ công việc của Võ Ngọc Minh, Chuyên viên Tư vấn Kỹ thuật và Lập trình Web tại Kuala Lumpur, gồm ứng dụng Next.js, đo lường Google Ads và công cụ trình duyệt.',
    },
    nav: {
      primaryLabel: 'Điều hướng chính',
      mobileLabel: 'Menu di động',
      skipToContent: 'Chuyển tới nội dung chính',
      links: {
        projects: 'Dự án',
        capabilities: 'Chuyên môn',
        archive: 'Lưu trữ',
        experience: 'Kinh nghiệm',
        contact: 'Liên hệ',
      },
      themeTooltip: 'Đổi giao diện sáng hoặc tối',
      themeAriaLabel: 'Chuyển giao diện sáng hoặc tối',
      languageTooltip: 'Switch to English',
      languageAriaLabel: 'Chuyển ngôn ngữ sang tiếng Anh (hiện tại: Tiếng Việt)',
      emailCta: 'Gửi email',
      menuButtonLabel: 'Menu',
      closeButtonLabel: 'Đóng',
      openMenuLabel: 'Mở menu điều hướng',
      closeMenuLabel: 'Đóng menu điều hướng',
    },
    hero: {
      name: 'Võ Ngọc Minh',
      headline: 'Tư vấn Kỹ thuật & Lập trình Web',
      subheadline:
        'Mình hỗ trợ Google Ads tại TDCX Kuala Lumpur, gỡ lỗi tracking và xây dựng ứng dụng web bằng Next.js, React, JavaScript.',
      location: 'Kuala Lumpur, Malaysia',
      currentFocus: 'TDCX (Dự án Google) · Ứng dụng Web & Hệ thống Tracking',
      primaryCta: 'Xem dự án tiêu biểu',
      secondaryCta: 'Gửi tin nhắn',
      artworkAlt: 'Mảng kiến trúc đá xám tối với đường ánh sáng đỏ son mảnh',
      portraitAlt: 'Mảng kiến trúc đá xám tối với đường ánh sáng đỏ son mảnh',
    },
    projectsSection: {
      title: 'Một trình quản lý tab và một bàn cờ tướng trực tuyến',
      description:
        'Cả hai đều là ứng dụng Next.js mình tự làm và cho lên sóng năm 2026. Ảnh chụp bên dưới được lấy trực tiếp từ bản đang chạy.',
      opensInNewTab: 'mở trong tab mới',
      imageLoadingLabel: 'Đang tải ảnh chụp dự án',
      imageErrorLabel: 'Không thể tải ảnh xem trước dự án.',
      items: [
        {
          id: 'tabflow',
          index: '01',
          title: 'TabFlow (SaveTab)',
          period: '2026 · Ứng dụng web',
          stack: ['Next.js', 'React', 'JavaScript'],
          summary:
            'Dành cho hội mở 87 tab trình duyệt và luôn tự nhủ lát nữa chắc chắn mình sẽ đọc. TabFlow biến đống tab hỗn loạn thành bảng Kanban kéo thả gọn gàng để bạn mạnh dạn tắt bớt tab mà không mất link (và cứu luôn thanh RAM đang kêu cứu).',
          highlights: [
            'Kéo thả tab vào từng cột đủ màu bằng chuột, cảm ứng hay bàn phím, hoặc thả ra ngoài để tạo nhóm mới ngay',
            'Tự gom video YouTube cùng kênh kèm ảnh xem trước, thời lượng và tự dịch nhanh tiêu đề tiếng Trung, Nhật, Hàn',
            'Dán cả mớ link hoặc thả file bookmarks.html từ Chrome, hoàn tác tức thì nếu xoá nhầm, dùng ngay tại trình duyệt hoặc đồng bộ Firebase',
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
          index: '02',
          title: 'Cờ Tướng - Xiangqi Master',
          period: '2026 · Cờ trực tuyến',
          stack: ['Next.js', 'React', 'JavaScript'],
          summary:
            'Chơi Cờ Tướng (Xiangqi) và Cờ Úp (Jieqi) trực tuyến mà không sợ ai lật bàn giữa quán trà đá. Rủ bạn bè vào phòng riêng, leo rank Elo hoặc ngồi thua máy 4 cấp độ trong yên bình.',
          highlights: [
            'Cờ Ngửa đúng luật chuẩn (bắt lộ mặt tướng và trường chiếu lặp 3 lần để khỏi câu giờ tới sáng) cùng Cờ Úp 30 quân úp ngẫu nhiên đi nước đầu mới lật mặt thật',
            'Ghép trận xếp hạng Elo, tạo phòng riêng 6 ký tự rủ bạn bè, vào làm khán giả chỉ trỏ miễn phí hoặc đánh 2 người cùng máy có tự xoay bàn',
            'Đấu với máy 4 cấp độ từ đánh cho vui tới đánh xong muốn tắt máy, có cẩm nang khai cuộc, biên bản chuẩn Việt Nam, 4 mặt bàn cờ và lưu bằng Firebase mấy ván bạn thề là sắp thắng',
          ],
          liveUrl: 'https://cotuongonl.vercel.app/',
          liveCta: 'Chơi Cờ Tướng',
          imagePath: '/assets/projects/xiangqi.webp',
          imageAlt:
            'Bàn cờ Xiangqi Master ở đầu ván đấu với máy cấp độ trung bình, bên phải là bảng Elo và chọn chế độ chơi',
        },
      ],
    },
    capabilitiesSection: {
      title: 'Lập trình web, đo lường chuyển đổi và tự động hóa trình duyệt',
      description:
        'Ba mảng công việc mình làm nhiều nhất, từ dựng ứng dụng React đến gỡ lỗi thẻ đo lường trên web thật.',
      items: [
        {
          id: 'web-development',
          index: '01',
          category: 'Phát triển Web',
          skills: ['Next.js', 'React', 'JavaScript', 'HTML/CSS'],
          description:
            'Xây dựng ứng dụng web tương tác, quản lý trạng thái gọn gàng và gỡ lỗi DOM.',
        },
        {
          id: 'technical-consulting',
          index: '02',
          category: 'Tư vấn & Tracking',
          skills: ['Google Ads', 'GTM', 'GA4', 'Debug thẻ'],
          description:
            'Kiểm tra thẻ đo lường, thiết lập tracking chuyển đổi và hướng dẫn xử lý lỗi dễ hiểu.',
        },
        {
          id: 'ai-workflow-automation',
          index: '03',
          category: 'Tự động hóa AI',
          skills: ['AI Coding', 'Bookmarklets', 'DOM Scripts'],
          description:
            'Dùng trợ lý AI làm công cụ trình duyệt tự động hóa ghi chú, điền form và tra cứu thẻ.',
        },
      ],
    },
    archiveSection: {
      title: 'Công cụ hỗ trợ, hệ thống tracking, đường ống dữ liệu và thị giác máy tính',
      filterGroupLabel: 'Lọc công việc trước đây theo lĩnh vực',
      categoryLabels: {
        All: 'Tất cả',
        'Automation & AI': 'Tự động hóa & AI',
        'Tracking & Web': 'Tracking & Web',
        'Data & Cloud': 'Dữ liệu & Cloud',
        'Computer Vision & Web': 'Thị giác máy tính',
      },
      showingPrefix: 'Hiển thị',
      showingConnector: 'trên',
      emptyState: 'Hiện chưa có mục lưu trữ nào khớp với bộ lọc này.',
      emptyStateTitle: 'Chưa có mục lưu trữ trong nhóm này',
      emptyStateDescription:
        'Hiện chưa có dự án lưu trữ nào khớp với bộ lọc bạn đang chọn.',
      resetFilterLabel: 'Hiển thị tất cả',
      expandLabel: 'Xem chi tiết',
      collapseLabel: 'Ẩn chi tiết',
      items: [
        {
          id: 'omnitool',
          index: '01',
          title: 'Omnitool: Công cụ hỗ trợ tự động với AI',
          organization: 'TDCX / Dự án Google',
          period: '2024 đến nay',
          category: 'Automation & AI',
          highlights: [
            'Các script trình duyệt làm cùng trợ lý AI để giảm thao tác lặp lại hằng ngày',
            'Hỗ trợ tạo ghi chú kèm lịch hẹn theo ngày làm việc và điền nhanh biểu mẫu QA',
            'Quét nhanh ID thẻ GTM, GA4, Google Ads và xem trạng thái trực tiếp của nhóm',
          ],
          technologies: ['JavaScript', 'Bookmarklets'],
        },
        {
          id: 'google-ads-tracking',
          index: '02',
          title: 'Triển khai đo lường Web & Google Ads',
          organization: 'TDCX / Dự án Google',
          period: '2024 đến nay',
          category: 'Tracking & Web',
          highlights: [
            'Gỡ lỗi JavaScript và HTML đo lường trực tiếp trên website khách hàng',
            'Thiết lập và kiểm tra thẻ GTM, GA4 và Google Ads tuân thủ quyền riêng tư',
          ],
          technologies: ['JavaScript', 'HTML', 'GTM', 'GA4', 'Google Ads'],
        },
        {
          id: 'azure-synapse-pipeline',
          index: '03',
          title: 'Đường ống dữ liệu Cloud & chuyển đổi SAP',
          organization: 'Rackspace',
          period: '2023 đến 2024',
          category: 'Data & Cloud',
          highlights: [
            'Xây dựng pipeline dữ liệu đám mây theo mô hình Medallion cho báo cáo BI',
            'Tự động nạp dữ liệu theo lô từ SAP và Oracle DMS',
            'Chuyển các truy vấn SAP cũ sang hệ phân tích đám mây và đối chiếu dữ liệu',
          ],
          technologies: ['Medallion Architecture', 'SAP Migration', 'Oracle DMS', 'BI Reporting'],
        },
        {
          id: 'video-search-cv',
          index: '04',
          title: 'Ứng dụng web tìm kiếm video & thị giác máy tính',
          organization: 'Vietbando',
          period: '2021',
          category: 'Computer Vision & Web',
          highlights: [
            'Xây dựng ứng dụng React.js để tải video và xem khung hình nhận diện',
            'Kết nối mô hình YOLO, ResNet với tìm kiếm siêu dữ liệu bằng ngôn ngữ tự nhiên',
          ],
          technologies: ['React.js', 'JavaScript', 'YOLO', 'ResNet'],
        },
      ],
    },
    experienceSection: {
      title: 'Ba chặng đường làm việc tại Kuala Lumpur và TP. Hồ Chí Minh',
      description:
        'Tư vấn kỹ thuật cho khách hàng Google Ads, kỹ sư dữ liệu doanh nghiệp và lập trình viên web.',
      educationHeading: 'Học vấn',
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
            'Thiết kế và kiểm chứng cấu trúc đo lường trên Google Tag Manager, Google Analytics 4 và Google Ads Conversion Tracking.',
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
      description: `Mình đang ở ${CONTACT_DETAILS.location}. Email là cách liên hệ nhanh nhất, hoặc dùng biểu mẫu để mở sẵn thư nháp.`,
      emailCta: 'Gửi email',
      copyIdle: 'Sao chép email',
      copyCopied: 'Đã sao chép',
      copyError: 'Sao chép lỗi',
      copyErrorTooltip: 'Trình duyệt đang chặn clipboard, bạn dùng trực tiếp nút email nhé',
      labels: {
        email: 'Email',
        phone: 'Điện thoại',
        linkedin: 'LinkedIn',
        github: 'GitHub',
      },
      form: {
        heading: 'Gửi lời nhắn trực tiếp',
        nameLabel: 'Tên của bạn',
        namePlaceholder: 'Nhập tên của bạn',
        emailLabel: 'Email',
        emailPlaceholder: 'ban@tenmien.com',
        messageLabel: 'Nội dung',
        messagePlaceholder: 'Chia sẻ ngắn gọn về dự án, đội ngũ hoặc vị trí bạn đang tìm',
        submitLabel: 'Gửi tin nhắn',
        submittingLabel: 'Đang mở thư nháp...',
        resetLabel: 'Viết tin nhắn khác',
        directFallbackLabel: 'Mở ứng dụng email',
        validation: {
          nameRequired: 'Vui lòng nhập tên để mình biết bạn là ai.',
          emailRequired: 'Vui lòng nhập địa chỉ email để mình phản hồi.',
          emailInvalid: 'Vui lòng nhập email hợp lệ, ví dụ ban@tenmien.com.',
          messageRequired: 'Vui lòng nhập nội dung về dự án hoặc vị trí trao đổi.',
          messageTooShort: 'Vui lòng viết thêm ít nhất 10 ký tự để mình có đủ thông tin phản hồi.',
        },
        status: {
          successTitle: 'Đã mở thư nháp trong ứng dụng email',
          successMessage:
            'Nội dung tin nhắn đã được điền sẵn vào thư nháp. Nếu ứng dụng email chưa mở, bạn hãy dùng liên kết bên dưới hoặc sao chép địa chỉ email.',
          errorTitle: 'Không mở được ứng dụng email',
          errorMessage:
            'Trình duyệt đã chặn liên kết gửi thư. Bạn có thể sao chép địa chỉ email bên cạnh để gửi trực tiếp.',
        },
      },
    },
    backToTopLabel: 'Lên đầu trang',
  },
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
    CONTACT_DETAILS.email,
    CONTACT_DETAILS.phoneDisplay,
    CONTACT_DETAILS.linkedinDisplay,
    CONTACT_DETAILS.githubDisplay,
    CONTACT_DETAILS.location,
  ];

  for (const locale of ['en', 'vi'] as const) {
    const content = PORTFOLIO_COPY[locale];
    strings.push(
      content.meta.title,
      content.meta.description,
      content.nav.primaryLabel,
      content.nav.mobileLabel,
      content.nav.skipToContent,
      ...Object.values(content.nav.links),
      content.nav.themeTooltip,
      content.nav.themeAriaLabel,
      content.nav.languageTooltip,
      content.nav.languageAriaLabel,
      content.nav.emailCta,
      content.nav.menuButtonLabel,
      content.nav.closeButtonLabel,
      content.nav.openMenuLabel,
      content.nav.closeMenuLabel,
      content.hero.name,
      content.hero.headline,
      content.hero.subheadline,
      content.hero.location,
      content.hero.currentFocus,
      content.hero.primaryCta,
      content.hero.secondaryCta,
      content.hero.artworkAlt,
      content.hero.portraitAlt,
      content.projectsSection.title,
      content.projectsSection.description,
      content.projectsSection.opensInNewTab,
      content.projectsSection.imageLoadingLabel,
      content.projectsSection.imageErrorLabel,
      content.capabilitiesSection.title,
      content.capabilitiesSection.description,
      content.archiveSection.title,
      content.archiveSection.filterGroupLabel,
      ...Object.values(content.archiveSection.categoryLabels),
      content.archiveSection.showingPrefix,
      content.archiveSection.showingConnector,
      content.archiveSection.emptyState,
      content.archiveSection.emptyStateTitle,
      content.archiveSection.emptyStateDescription,
      content.archiveSection.resetFilterLabel,
      content.archiveSection.expandLabel,
      content.archiveSection.collapseLabel,
      content.experienceSection.title,
      content.experienceSection.description,
      content.experienceSection.educationHeading,
      content.experienceSection.education.institution,
      content.experienceSection.education.degree,
      content.experienceSection.education.period,
      content.experienceSection.education.location,
      content.contactSection.title,
      content.contactSection.description,
      content.contactSection.emailCta,
      content.contactSection.copyIdle,
      content.contactSection.copyCopied,
      content.contactSection.copyError,
      content.contactSection.copyErrorTooltip,
      ...Object.values(content.contactSection.labels),
      content.contactSection.form.heading,
      content.contactSection.form.nameLabel,
      content.contactSection.form.namePlaceholder,
      content.contactSection.form.emailLabel,
      content.contactSection.form.emailPlaceholder,
      content.contactSection.form.messageLabel,
      content.contactSection.form.messagePlaceholder,
      content.contactSection.form.submitLabel,
      content.contactSection.form.submittingLabel,
      content.contactSection.form.resetLabel,
      content.contactSection.form.directFallbackLabel,
      ...Object.values(content.contactSection.form.validation),
      ...Object.values(content.contactSection.form.status),
      content.backToTopLabel
    );

    for (const p of content.projectsSection.items) {
      strings.push(p.title, p.period, p.summary, p.liveCta, p.imageAlt, ...p.stack, ...p.highlights);
      if (p.repoCta) strings.push(p.repoCta);
    }
    for (const c of content.capabilitiesSection.items) {
      strings.push(c.category, c.description, ...c.skills);
    }
    for (const a of content.archiveSection.items) {
      strings.push(a.title, a.organization, a.period, a.category, ...a.highlights, ...a.technologies);
    }
    for (const e of content.experienceSection.items) {
      strings.push(e.organization, e.role, e.period, e.location, e.summary, ...e.highlights);
    }
  }

  return strings;
}

export function auditCopyCompliance(texts: string[]): {
  hasEmDash: boolean;
  emDashMatches: string[];
  hasSpacedEnDash: boolean;
  spacedEnDashMatches: string[];
  buzzwordMatches: string[];
} {
  const emDashMatches: string[] = [];
  const spacedEnDashMatches: string[] = [];
  const buzzwordMatches: string[] = [];

  for (const text of texts) {
    if (text.includes('\u2014')) {
      emDashMatches.push(text);
    }
    if (text.includes(' \u2013 ') || text.includes('\u2013')) {
      spacedEnDashMatches.push(text);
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
    hasSpacedEnDash: spacedEnDashMatches.length > 0,
    spacedEnDashMatches,
    buzzwordMatches,
  };
}
