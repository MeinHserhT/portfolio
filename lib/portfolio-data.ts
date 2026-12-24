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
    pauseSceneLabel: string;
    playSceneLabel: string;
    labels: {
      email: string;
      phone: string;
      linkedin: string;
      github: string;
    };
  };
  backToTopLabel: string;
}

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
      'A Kanban board for tabs you refuse to close, before your laptop fan takes flight.',
    highlights: [
      'Drag tabs across color-coded columns with mouse, touch, or keyboard',
      'Auto-groups links by site and YouTube channel, with durations and CJK title translation',
      'Bulk-paste URLs or import Chrome bookmarks.html, with undo and optional Firebase sync',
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
      'Online Xiangqi and Mystery Chess, so you can blunder your chariot without flipping a real table.',
    highlights: [
      'Full Xiangqi rules (flying general, 3-fold perpetual check) plus 30-piece face-down Mystery Chess',
      'Ranked Elo queue, 6-character friend rooms, spectator mode, and 2-player local play',
      '4-level bot, opening guides, FEN copy, 4 board styles, and Firebase saves for games you almost won',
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
    hero: HERO_CONTENT,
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
      description: `Based in ${CONTACT_DETAILS.location}. Email is the quickest way to reach me, or connect on GitHub and LinkedIn.`,
      pauseSceneLabel: 'Pause scene',
      playSceneLabel: 'Play scene',
      labels: {
        email: 'Email',
        phone: 'Phone',
        linkedin: 'LinkedIn',
        github: 'GitHub',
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
            'Bảng Kanban gom đống tab bạn nhất quyết không tắt, trước khi quạt laptop kịp cất cánh.',
          highlights: [
            'Kéo thả tab qua các cột màu bằng chuột, cảm ứng hoặc bàn phím',
            'Tự gom link theo trang web và kênh YouTube, kèm thời lượng và dịch nhanh tiêu đề Trung, Nhật, Hàn',
            'Dán hàng loạt URL hoặc nhập bookmarks.html từ Chrome, có hoàn tác và đồng bộ Firebase',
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
            'Cờ Tướng và Cờ Úp trực tuyến, để lỡ mất con Xe cũng không ai phải lật bàn trà đá.',
          highlights: [
            'Cờ Ngửa đúng luật chuẩn (lộ mặt tướng, trường chiếu 3 lần) và Cờ Úp 30 quân',
            'Ghép trận xếp hạng Elo, phòng riêng 6 ký tự, chế độ khán giả và đánh 2 người cùng máy',
            'Máy 4 cấp độ, cẩm nang khai cuộc, biên bản chuẩn Việt Nam, 4 bàn cờ và lưu Firebase mấy ván suýt thắng',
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
      description: `Mình đang làm việc tại ${CONTACT_DETAILS.location}. Email là cách liên hệ nhanh nhất, hoặc kết nối trực tiếp qua GitHub và LinkedIn.`,
      pauseSceneLabel: 'Tạm dừng cảnh',
      playSceneLabel: 'Chạy cảnh',
      labels: {
        email: 'Email',
        phone: 'Điện thoại',
        linkedin: 'LinkedIn',
        github: 'GitHub',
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
