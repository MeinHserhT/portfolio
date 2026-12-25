import { PROJECT_SLUGS, type ProjectSlug } from './i18n-routes.ts';
import type { Locale } from './portfolio-data.ts';

export interface ArchitectureLayer {
  layer: string;
  detail: string;
}

export interface EngineeringDecision {
  title: string;
  decision: string;
  tradeoff: string;
}

export interface ProjectCaseStudy {
  slug: ProjectSlug;
  index: string;
  title: string;
  tagline: string;
  role: string;
  period: string;
  stack: string[];
  liveUrl?: string;
  liveCta?: string;
  repoUrl?: string;
  repoCta?: string;
  imagePath?: string;
  imageAlt?: string;
  linkToTrackingLab?: boolean;
  metaDescription: string;
  problem: string[];
  architecture: ArchitectureLayer[];
  decisions: EngineeringDecision[];
  highlights: string[];
}

export const CASE_STUDIES: Record<Locale, Record<ProjectSlug, ProjectCaseStudy>> = {
  en: {
    tabflow: {
      slug: 'tabflow',
      index: '01',
      title: 'TabFlow (SaveTab)',
      tagline:
        'A local-first Kanban workspace that turns chaotic browser tabs into searchable, auto-grouped columns with optional cloud sync.',
      role: 'Solo Product Engineer',
      period: '2026',
      stack: ['Next.js 15', 'React 19', 'TypeScript', '@dnd-kit', 'Zustand', 'Firebase'],
      liveUrl: 'https://savetab.vercel.app/',
      liveCta: 'Open TabFlow',
      repoUrl: 'https://github.com/MeinHserhT/savetab',
      repoCta: 'View Source',
      imagePath: '/assets/projects/tabflow.webp',
      imageAlt:
        'TabFlow board with three saved tab groups, links sub-grouped by domain, and YouTube videos showing their durations',
      metaDescription:
        'Engineering case study for TabFlow (SaveTab): Next.js 15, TypeScript, @dnd-kit Kanban workspace, server-side metadata scraping, CJK translation, and local-first Firebase sync.',
      problem: [
        'Knowledge workers keep dozens of browser tabs open because browser bookmarks feel like a graveyard: flat folders, no visual grouping, and raw URLs with no context.',
        'The goal was to build an instant-start workspace where pasting 20 URLs or dropping a Chrome bookmarks.html export produces an organized board in under a second—without forcing sign-up first.',
      ],
      architecture: [
        {
          layer: 'Client State & Persistence (Zustand + localStorage)',
          detail:
            'Normalized board/column/tab store with deterministic undo snapshots so guests can drag, edit, and bulk-import offline immediately.',
        },
        {
          layer: 'Accessible Drag-and-Drop (@dnd-kit)',
          detail:
            'Pointer, touch, and keyboard sensors wired to collision detection across lanes so reordering works consistently on desktop and mobile.',
        },
        {
          layer: 'Metadata & Translation API Routes (/api/scrape, /api/translate)',
          detail:
            'Next.js route handlers fetch page titles, thumbnails, and YouTube video durations server-side, plus on-the-fly CJK title translation without exposing browser CORS failures.',
        },
        {
          layer: 'Opt-in Cloud Sync (Firebase Auth & Firestore)',
          detail:
            'Signed-in users sync board updates across devices with schema-checked Firestore security rules and graceful fallback to local storage.',
        },
      ],
      decisions: [
        {
          title: 'Local-first guest mode before authentication',
          decision:
            'Persist full workspace state in localStorage by default and upgrade to Firestore only when a user signs in.',
          tradeoff:
            'Adds state-merge logic on first login, but removes signup friction and keeps the demo usable in one click.',
        },
        {
          title: 'Domain & YouTube channel sub-grouping inside columns',
          decision:
            'Automatically cluster tabs sharing the same host or YouTube channel inside each Kanban lane while keeping individual links draggable.',
          tradeoff:
            'Requires careful drag-target indexing, yet cuts visual clutter dramatically when saving 10+ research videos at once.',
        },
        {
          title: 'Server-side scraping with bounded timeouts',
          decision:
            'Enrich pasted URLs asynchronously via Next.js API routes instead of blocking UI insertion.',
          tradeoff:
            'Links appear instantly with URL fallbacks first and hydrate rich titles/durations as responses arrive, avoiding sluggish bulk pastes.',
        },
      ],
      highlights: [
        'Drag-and-drop Kanban columns supporting mouse, touch, and keyboard navigation',
        'Bulk URL paste (Ctrl/Cmd+V), Chrome bookmarks.html import, command palette, and instant undo',
        'Automatic YouTube channel grouping, video duration badges, and CJK title translation',
        'Full EN/VI bilingual interface with dark/light themes and Firestore security rules checks in CI',
      ],
    },
    xiangqi: {
      slug: 'xiangqi',
      index: '02',
      title: 'Cờ Tướng - Xiangqi Master',
      tagline:
        'Real-time multiplayer Chinese Chess (Xiangqi) and 30-piece Mystery Chess (Cờ Úp) with a dedicated WebSocket server and dual Elo ladders.',
      role: 'Solo Full-Stack Engineer',
      period: '2026',
      stack: ['Next.js 15', 'React 19', 'TypeScript', 'WebSockets (ws)', 'Firebase Admin'],
      liveUrl: 'https://cotuongonl.vercel.app/',
      liveCta: 'Play Xiangqi Master',
      repoUrl: 'https://github.com/MeinHserhT/cotuongonl',
      repoCta: 'View Source',
      imagePath: '/assets/projects/xiangqi.webp',
      imageAlt:
        'Xiangqi Master board at the start of a game against the medium AI, with the Elo and game mode panel on the right',
      metaDescription:
        'Engineering case study for Xiangqi Master: full Xiangqi and Jieqi rule engine, standalone Node.js WebSocket server, 4-level AI bot, and Firebase Admin Elo ratings.',
      problem: [
        'Many browser Xiangqi sites skip strict endgame rules like flying-general checks or 3-fold perpetual checks, and very few properly implement Vietnamese Mystery Chess (Cờ Úp) where hidden pieces change movement rules depending on which side of the river they are revealed on.',
        'Supporting live matchmaking, private 6-character rooms, spectator feeds, and persistent ratings required reliable real-time transport beyond stateless serverless APIs.',
      ],
      architecture: [
        {
          layer: 'Deterministic Rule Engine (TypeScript)',
          detail:
            'Pure move generator and validator handling standard Xiangqi rules (flying general, perpetual-check repetition) plus Jieqi face-down randomization and river-crossing Advisor/Elephant rules.',
        },
        {
          layer: 'Standalone WebSocket Server (ws + Dockerfile.ws)',
          detail:
            'Dedicated low-latency socket server managing ranked Elo matchmaking queues, 6-character private rooms, spectator broadcasts, and reconnect state.',
        },
        {
          layer: 'Server-Verified Ratings & Persistence (Firebase Admin)',
          detail:
            'Separates Standard and Jieqi Elo ladders, persists completed matches for review, and exposes /api/health probes alongside a deploy/rollback runbook.',
        },
        {
          layer: 'Interactive Client & SEO Content Hub (Next.js App Router)',
          detail:
            'Canvas/CSS animated board with 4 styles, 4-level AI bot, FEN export, local 2-player auto-flip, plus indexed puzzle and opening guide routes.',
        },
      ],
      decisions: [
        {
          title: 'Split WebSocket process from Next.js stateless routes',
          decision:
            'Run the live match server as a dedicated ws service (with its own Dockerfile and health probe) instead of polling Firestore.',
          tradeoff:
            'Introduces a second deployment unit, but eliminates move-latency jitter and prevents unnecessary Firestore read/write fan-out for spectators.',
        },
        {
          title: 'Pure TypeScript rule engine shared across UI and tests',
          decision:
            'Keep board legality, FEN serialization, and repetition detection strictly decoupled from React components.',
          tradeoff:
            'Enables fast automated unit testing on edge cases (like perpetual check loops and Jieqi piece reveals) without spinning up a browser.',
        },
        {
          title: 'Separate Standard & Jieqi Elo ladders',
          decision:
            'Track two independent rating histories per account instead of blending them.',
          tradeoff:
            'Keeps competitive matchmaking fair because Cờ Úp introduces hidden-information variance distinct from classic Xiangqi.',
        },
      ],
      highlights: [
        'Strict rule enforcement for both classic Xiangqi and 30-piece Mystery Chess (Cờ Úp)',
        'Ranked matchmaking, 6-character friend rooms, live spectator mode, and local auto-flip play',
        '4-level AI bot, interactive opening trainer, Vietnamese notation export, and FEN copy',
        'Production health endpoints (/api/health) and documented deployment/rollback runbook',
      ],
    },
    omnitool: {
      slug: 'omnitool',
      index: '03',
      title: 'Omnitool: Support & Tag Diagnostics',
      tagline:
        'Zero-install browser utilities built for Google Ads technical support—combining live GTM/GA4/AW tag inspection with automated case-note and QA workflows.',
      role: 'Author & Technical Solution Specialist',
      period: '2024 to Present',
      stack: ['JavaScript', 'Bookmarklets', 'DOM & dataLayer APIs', 'GTM / GA4 / Google Ads'],
      linkToTrackingLab: true,
      metaDescription:
        'Engineering case study for Omnitool: privacy-first browser scripts and bookmarklets that scan GTM/GA4/Google Ads tags, schedule business-day follow-ups, and automate QA workflows.',
      problem: [
        'During live Google Ads troubleshooting calls, specialists switch repeatedly across client websites, CRM case forms, QA rubrics, and team availability boards. Locked-down enterprise browsers also restrict installing unapproved extensions.',
        'Manual copy-pasting of tag IDs (GTM-*, G-*, AW-*), follow-up dates across weekends, and repetitive QA checklists wasted minutes on every ticket and invited typos.',
      ],
      architecture: [
        {
          layer: 'Zero-Install Browser Bookmarklets & DOM Scripts',
          detail:
            'Self-contained client-side JavaScript modules executed directly in the active tab with no extension store approval or backend infrastructure required.',
        },
        {
          layer: 'Live Tag & dataLayer Inspector',
          detail:
            'Scans script tags, network-loaded Google containers, and window.dataLayer events on client pages to surface GTM, GA4, Google Ads IDs, and Consent Mode signals in one glance.',
        },
        {
          layer: 'Case-Note & Business-Day Scheduler',
          detail:
            'Generates structured troubleshooting summaries and computes follow-up dates while automatically skipping weekends, paired with deterministic QA form autofill.',
        },
        {
          layer: 'Live Team Availability View',
          detail:
            'Lightweight status readout so specialists can coordinate warm handoffs and escalations without bouncing across multiple tabs.',
        },
      ],
      decisions: [
        {
          title: '100% client-side execution with zero external telemetry',
          decision:
            'Run every scanner and autofill routine strictly inside the local browser session without sending DOM or ticket data to external servers.',
          tradeoff:
            'No centralized cloud analytics for tool usage, but guarantees full compliance with client confidentiality and enterprise security boundaries.',
        },
        {
          title: 'Modular single-purpose utilities over a monolithic extension',
          decision:
            'Build small, auditable scripts (tag scan, note formatter, QA autofill) that break independently if an upstream CRM UI changes.',
          tradeoff:
            'Updating selectors takes minutes in one isolated script instead of risking the whole toolkit going down during a shift.',
        },
        {
          title: 'Defensive DOM querying for live client sites',
          decision:
            'Guard every window.dataLayer and DOM read against missing globals, CSP restrictions, and malformed payloads.',
          tradeoff:
            'Slightly more boilerplate checks, yet ensures the inspector never throws console errors onto a live client storefront.',
        },
      ],
      highlights: [
        'Instant discovery of GTM, GA4, and Google Ads conversion IDs on live client pages',
        'Structured case notes with automatic business-day follow-up calculation and QA autofill',
        'Zero external data transmission—safe for enterprise Google Ads client sessions',
        'Directly inspired the interactive Tracking & dataLayer Audit Lab featured on this portfolio',
      ],
    },
  },
  vi: {
    tabflow: {
      slug: 'tabflow',
      index: '01',
      title: 'TabFlow (SaveTab)',
      tagline:
        'Không gian Kanban ưu tiên cục bộ (local-first) biến hàng chục tab trình duyệt hỗn loạn thành các cột tự gom nhóm, kèm đồng bộ đám mây tùy chọn.',
      role: 'Kỹ sư sản phẩm độc lập',
      period: '2026',
      stack: ['Next.js 15', 'React 19', 'TypeScript', '@dnd-kit', 'Zustand', 'Firebase'],
      liveUrl: 'https://savetab.vercel.app/',
      liveCta: 'Mở TabFlow',
      repoUrl: 'https://github.com/MeinHserhT/savetab',
      repoCta: 'Xem mã nguồn',
      imagePath: '/assets/projects/tabflow.webp',
      imageAlt:
        'Bảng TabFlow với ba nhóm tab đã lưu, liên kết gom theo tên miền và danh sách video YouTube kèm thời lượng',
      metaDescription:
        'Phân tích kỹ thuật TabFlow (SaveTab): Next.js 15, TypeScript, bảng Kanban @dnd-kit, API lấy metadata & dịch tiêu đề CJK phía server và đồng bộ Firebase.',
      problem: [
        'Người làm việc trên web thường giữ hàng chục tab vì thanh dấu trang mặc định quá phẳng, thiếu phân nhóm trực quan và không có ngữ cảnh khi quay lại đọc.',
        'Mục tiêu là dựng một bảng làm việc mở lên dùng ngay: dán 20 đường dẫn hoặc thả file Chrome bookmarks.html là có bảng gọn gàng trong chưa đầy một giây, không ép đăng nhập trước.',
      ],
      architecture: [
        {
          layer: 'Trạng thái & Lưu cục bộ (Zustand + localStorage)',
          detail:
            'Kho dữ liệu bảng/cột/tab được chuẩn hóa kèm bản chụp hoàn tác (undo stack) giúp khách kéo thả, sửa và nhập hàng loạt ngay cả khi chưa đăng nhập.',
        },
        {
          layer: 'Kéo thả chuẩn tiếp cận (@dnd-kit)',
          detail:
            'Kết hợp cảm biến chuột, cảm ứng và bàn phím cùng thuật toán phát hiện va chạm giữa các cột để thao tác ổn định trên cả desktop lẫn di động.',
        },
        {
          layer: 'API lấy metadata & dịch tiêu đề (/api/scrape, /api/translate)',
          detail:
            'Route phía server của Next.js tự lấy tiêu đề, ảnh thu nhỏ, thời lượng video YouTube và dịch tiêu đề Trung/Nhật/Hàn mà không bị lỗi CORS ở trình duyệt.',
        },
        {
          layer: 'Đồng bộ đám mây tùy chọn (Firebase Auth & Firestore)',
          detail:
            'Khi người dùng đăng nhập, dữ liệu tự đồng bộ nhiều thiết bị với Firestore Security Rules kiểm soát schema chặt chẽ và dự phòng an toàn về localStorage.',
        },
      ],
      decisions: [
        {
          title: 'Dùng ngay local-first trước khi yêu cầu đăng nhập',
          decision:
            'Lưu toàn bộ bảng trong localStorage làm mặc định và chỉ nâng cấp lên Firestore khi người dùng chủ động đăng nhập.',
          tradeoff:
            'Cần thêm logic gộp trạng thái lần đăng nhập đầu tiên, đổi lại loại bỏ rào cản đăng ký và giúp ai cũng thử được ngay lập tức.',
        },
        {
          title: 'Tự gom nhóm theo tên miền và kênh YouTube trong từng cột',
          decision:
            'Tự động xếp cụm các link cùng website hoặc cùng kênh YouTube ngay trong mỗi cột Kanban nhưng vẫn giữ khả năng kéo từng mục lẻ.',
          tradeoff:
            'Đòi hỏi tính chỉ số vị trí kéo thả cẩn thận hơn, nhưng giảm đáng kể độ rối mắt khi lưu 10+ video nghiên cứu cùng lúc.',
        },
        {
          title: 'Làm giàu metadata bất đồng bộ có giới hạn thời gian',
          decision:
            'Chèn ngay link vào giao diện với tiêu đề dự phòng rồi gọi API phía server cập nhật tiêu đề/thời lượng sau.',
          tradeoff:
            'Dán hàng loạt URL phản hồi tức thì, không bao giờ làm đơ giao diện khi có trang đích phản hồi chậm.',
        },
      ],
      highlights: [
        'Kéo thả cột Kanban mượt bằng chuột, cảm ứng và bàn phím',
        'Dán hàng loạt URL (Ctrl/Cmd+V), nhập Chrome bookmarks.html, bảng lệnh nhanh và hoàn tác tức thì',
        'Tự gom nhóm theo kênh YouTube, hiển thị thời lượng video và dịch nhanh tiêu đề CJK',
        'Giao diện song ngữ Anh/Việt, sáng/tối và kiểm tra Firestore rules tự động trong CI',
      ],
    },
    xiangqi: {
      slug: 'xiangqi',
      index: '02',
      title: 'Cờ Tướng - Xiangqi Master',
      tagline:
        'Nền tảng Cờ Tướng và Cờ Úp 30 quân trực tuyến thời gian thực với máy chủ WebSocket tách rời và hai bảng xếp hạng Elo độc lập.',
      role: 'Kỹ sư Full-Stack độc lập',
      period: '2026',
      stack: ['Next.js 15', 'React 19', 'TypeScript', 'WebSockets (ws)', 'Firebase Admin'],
      liveUrl: 'https://cotuongonl.vercel.app/',
      liveCta: 'Chơi Cờ Tướng',
      repoUrl: 'https://github.com/MeinHserhT/cotuongonl',
      repoCta: 'Xem mã nguồn',
      imagePath: '/assets/projects/xiangqi.webp',
      imageAlt:
        'Bàn cờ Xiangqi Master ở đầu ván đấu với máy cấp độ trung bình, bên phải là bảng Elo và chọn chế độ chơi',
      metaDescription:
        'Phân tích kỹ thuật Xiangqi Master: bộ luật Cờ Tướng & Cờ Úp chuẩn, máy chủ WebSocket tách rời, bot 4 cấp độ và hệ thống Elo trên Firebase Admin.',
      problem: [
        'Nhiều trang chơi Cờ Tướng trên trình duyệt bỏ qua các luật tàn cuộc quan trọng như lộ mặt tướng hay trường chiếu lặp 3 lần, và rất ít nơi xử lý đúng luật Cờ Úp (Sĩ/Tượng lật ở sân đối phương được qua sông tự do).',
        'Để hỗ trợ ghép trận Elo trực tuyến, phòng riêng 6 ký tự, chế độ khán giả và lưu lịch sử ván đấu mượt mà, cần một tầng truyền tải thời gian thực ổn định thay vì API không trạng thái.',
      ],
      architecture: [
        {
          layer: 'Bộ luật cờ thuần TypeScript (Deterministic Rule Engine)',
          detail:
            'Tách biệt hoàn toàn logic sinh nước đi hợp lệ, bắt lộ mặt tướng, trường chiếu 3 lần và luật lật quân Cờ Úp khỏi tầng giao diện React.',
        },
        {
          layer: 'Máy chủ WebSocket tách rời (ws + Dockerfile.ws)',
          detail:
            'Dịch vụ socket độ trễ thấp quản lý hàng đợi ghép trận Elo, phòng bạn bè 6 ký tự, phát nước đi tới khán giả và khôi phục kết nối.',
        },
        {
          layer: 'Xếp hạng & Lưu ván đấu phía server (Firebase Admin)',
          detail:
            'Tách riêng điểm Elo Cờ Ngửa và Cờ Úp, lưu ván đấu để xem lại, kèm endpoint kiểm tra sức khỏe /api/health và tài liệu runbook triển khai/rollback.',
        },
        {
          layer: 'Giao diện tương tác & Cụm nội dung SEO (Next.js App Router)',
          detail:
            'Bàn cờ có hiệu ứng quân đi với 4 giao diện, bot 4 cấp độ, xuất FEN, chế độ 2 người cùng máy tự xoay bàn cùng các trang thế cờ và khai cuộc chuẩn SEO.',
        },
      ],
      decisions: [
        {
          title: 'Tách tiến trình WebSocket khỏi các route Next.js',
          decision:
            'Chạy máy chủ ván đấu trực tuyến bằng dịch vụ ws riêng (có Dockerfile và health check độc lập) thay vì polling qua Firestore.',
          tradeoff:
            'Thêm một đơn vị triển khai, nhưng giảm độ trễ từng nước đi và tránh tốn lượt đọc/ghi Firestore khi nhiều khán giả cùng theo dõi.',
        },
        {
          title: 'Đóng gói bộ luật cờ thuần không phụ thuộc UI',
          decision:
            'Tách riêng toàn bộ hàm kiểm tra nước đi, mã hóa FEN và phát hiện lặp nước chiếu thành module TypeScript thuần.',
          tradeoff:
            'Cho phép viết unit test nhanh cho các tình huống hóc búa (trường chiếu, lật quân Cờ Úp qua sông) mà không cần khởi chạy trình duyệt.',
        },
        {
          title: 'Tách độc lập hai bảng Elo Cờ Ngửa và Cờ Úp',
          decision:
            'Lưu và tính Elo riêng cho từng thể thức thay vì gộp chung một chỉ số.',
          tradeoff:
            'Giữ ghép trận công bằng vì Cờ Úp có yếu tố xác suất thông tin ẩn khác hẳn Cờ Tướng truyền thống.',
        },
      ],
      highlights: [
        'Kiểm tra chặt chẽ luật Cờ Tướng chuẩn và Cờ Úp 30 quân úp ngẫu nhiên',
        'Ghép trận Elo, phòng riêng 6 ký tự, chế độ khán giả và đánh 2 người cùng máy tự xoay bàn',
        'Bot 4 cấp độ, cẩm nang khai cuộc tương tác, biên bản chuẩn Việt Nam và sao chép FEN',
        'Endpoint giám sát /api/health cùng tài liệu quy trình triển khai và rollback',
      ],
    },
    omnitool: {
      slug: 'omnitool',
      index: '03',
      title: 'Omnitool: Công cụ Hỗ trợ & Chẩn đoán Thẻ',
      tagline:
        'Bộ công cụ trình duyệt không cần cài đặt phục vụ hỗ trợ kỹ thuật Google Ads: quét thẻ GTM/GA4/AW trực tiếp kết hợp tự động hóa ghi chú và biểu mẫu QA.',
      role: 'Tác giả & Chuyên viên Giải pháp Kỹ thuật',
      period: '2024 đến nay',
      stack: ['JavaScript', 'Bookmarklets', 'DOM & dataLayer APIs', 'GTM / GA4 / Google Ads'],
      linkToTrackingLab: true,
      metaDescription:
        'Phân tích kỹ thuật Omnitool: bộ script trình duyệt ưu tiên quyền riêng tư giúp quét thẻ GTM/GA4/Google Ads, tính lịch hẹn ngày làm việc và điền nhanh biểu mẫu QA.',
      problem: [
        'Trong các cuộc gọi gỡ lỗi Google Ads trực tiếp, chuyên viên phải chuyển liên tục giữa website khách hàng, hệ thống ghi chú CRM, bảng chấm QA và lịch trực của nhóm; đồng thời môi trường trình duyệt doanh nghiệp hạn chế cài extension ngoài.',
        'Việc chép tay mã thẻ (GTM-*, G-*, AW-*), tự đếm ngày hẹn bỏ cuối tuần và điền lặp lại các mục QA làm tốn nhiều phút ở mỗi ticket và dễ phát sinh sai sót.',
      ],
      architecture: [
        {
          layer: 'Bookmarklets & Script trình duyệt không cần cài đặt',
          detail:
            'Các module JavaScript độc lập chạy ngay trên tab đang mở mà không cần duyệt qua kho tiện ích mở rộng hay dựng máy chủ trung gian.',
        },
        {
          layer: 'Bộ quét thẻ & dataLayer trực tiếp',
          detail:
            'Đọc thẻ script, container Google đang nạp và hàng đợi window.dataLayer trên trang khách hàng để liệt kê mã GTM, GA4, Google Ads và trạng thái Consent Mode ngay lập tức.',
        },
        {
          layer: 'Trình tạo ghi chú & Lịch hẹn theo ngày làm việc',
          detail:
            'Sinh cấu trúc tóm tắt sự cố chuẩn, tự tính ngày gọi lại bỏ qua thứ Bảy/Chủ Nhật, đi kèm điền nhanh biểu mẫu QA một chạm.',
        },
        {
          layer: 'Bảng xem trạng thái trực tiếp của nhóm',
          detail:
            'Góc nhìn gọn nhẹ giúp chuyên viên phối hợp bàn giao ca và chuyển cấp xử lý mà không phải mở nhiều tab song song.',
        },
      ],
      decisions: [
        {
          title: 'Chạy 100% phía trình duyệt, không gửi dữ liệu ra ngoài',
          decision:
            'Mọi thao tác quét thẻ và điền form đều thực thi cục bộ trong phiên trình duyệt, tuyệt đối không gọi API thu thập dữ liệu bên ngoài.',
          tradeoff:
            'Không có bảng thống kê tập trung về lượt dùng công cụ, nhưng bảo đảm tuân thủ tuyệt đối chuẩn bảo mật và quyền riêng tư của khách hàng.',
        },
        {
          title: 'Chia thành các tiện ích nhỏ độc lập thay vì một khối duy nhất',
          decision:
            'Tách riêng từng script (quét thẻ, tạo ghi chú, điền QA) để nếu giao diện CRM thay đổi thì không làm hỏng toàn bộ công cụ.',
          tradeoff:
            'Khi cần cập nhật selector chỉ tốn vài phút sửa đúng một module nhỏ giữa ca làm việc.',
        },
        {
          title: 'Truy vấn DOM phòng thủ trên website thật của khách hàng',
          decision:
            'Mọi lệnh đọc window.dataLayer và DOM đều có lớp kiểm tra an toàn trước giới hạn CSP hoặc payload bị lỗi.',
          tradeoff:
            'Thêm vài dòng kiểm tra biên, đổi lại bộ quét không bao giờ gây lỗi console hay ảnh hưởng trang bán hàng thật của khách.',
        },
      ],
      highlights: [
        'Phát hiện tức thì mã thẻ GTM, GA4 và Google Ads Conversion trên website thật của khách hàng',
        'Tạo ghi chú case chuẩn, tự tính lịch hẹn theo ngày làm việc và điền nhanh QA',
        'Không truyền dữ liệu ra ngoài — an toàn cho phiên hỗ trợ khách hàng doanh nghiệp',
        'Là nguồn cảm hứng trực tiếp cho Phòng kiểm toán Tracking & dataLayer tương tác trên trang này',
      ],
    },
  },
};

export function getCaseStudy(slug: ProjectSlug, locale: Locale): ProjectCaseStudy {
  return CASE_STUDIES[locale][slug];
}

export function getNextCaseStudy(slug: ProjectSlug, locale: Locale): ProjectCaseStudy {
  const index = PROJECT_SLUGS.indexOf(slug);
  const nextSlug = PROJECT_SLUGS[(index + 1) % PROJECT_SLUGS.length];
  return CASE_STUDIES[locale][nextSlug];
}
