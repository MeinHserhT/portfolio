import type { Locale } from './portfolio-data.ts';

export type TrackingScenarioId =
  | 'duplicate-purchase'
  | 'consent-blocked'
  | 'healthy-setup';

export type FunnelEventName = 'view_item' | 'add_to_cart' | 'purchase';

export type TagStatusKind = 'verified' | 'warning' | 'blocked' | 'idle';

export type EventRowStatus = 'ok' | 'warning' | 'blocked' | 'deduped';

export interface DataLayerEntry {
  id: string;
  event: string;
  timestampLabel: string;
  payload: Record<string, unknown>;
  status: EventRowStatus;
  highlightKeys: string[];
  note?: {
    en: string;
    vi: string;
  };
}

export interface TagAuditRow {
  tagId: string;
  platform: string;
  status: TagStatusKind;
  fireCount: number;
  summary: string;
}

export interface AuditIssue {
  severity: 'error' | 'warning';
  code: string;
  title: string;
  impact: string;
}

export interface FixDiff {
  filename: string;
  removedLines: string[];
  addedLines: string[];
}

export interface TrackingAuditResult {
  overallStatus: TagStatusKind;
  reportedRevenue: number;
  expectedRevenue: number;
  purchaseFireCount: number;
  tags: TagAuditRow[];
  issues: AuditIssue[];
  rootCause: string;
  fixSummary: string;
  fixDiff: FixDiff;
}

export interface ScenarioDefinition {
  id: TrackingScenarioId;
  tabLabel: string;
  shortTag: string;
  summary: string;
}

export const TRACKING_SCENARIO_IDS: readonly TrackingScenarioId[] = [
  'duplicate-purchase',
  'consent-blocked',
  'healthy-setup',
] as const;

export const SAMPLE_PRODUCT = {
  item_id: 'SKU-RUN-42',
  item_name: 'Pro Running Shoes',
  price: 120,
  quantity: 1,
  currency: 'USD',
  orderId: 'ORD-2026-8419',
} as const;

function formatStepTime(stepIndex: number): string {
  const totalSeconds = 12 + stepIndex * 4;
  const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const secs = String(totalSeconds % 60).padStart(2, '0');
  return `00:${mins}.${secs}`;
}

function buildEcommercePayload(
  eventName: FunnelEventName,
  scenarioId: TrackingScenarioId,
  fixApplied: boolean
): Record<string, unknown> {
  const baseItem = {
    item_id: SAMPLE_PRODUCT.item_id,
    item_name: SAMPLE_PRODUCT.item_name,
    price: SAMPLE_PRODUCT.price,
    quantity: SAMPLE_PRODUCT.quantity,
  };

  if (eventName !== 'purchase') {
    return {
      event: eventName,
      ecommerce: {
        currency: SAMPLE_PRODUCT.currency,
        value: SAMPLE_PRODUCT.price,
        items: [baseItem],
      },
    };
  }

  const missingTransactionId = scenarioId === 'duplicate-purchase' && !fixApplied;

  return {
    event: 'purchase',
    ecommerce: missingTransactionId
      ? {
          currency: SAMPLE_PRODUCT.currency,
          value: SAMPLE_PRODUCT.price,
          items: [baseItem],
        }
      : {
          transaction_id: SAMPLE_PRODUCT.orderId,
          currency: SAMPLE_PRODUCT.currency,
          value: SAMPLE_PRODUCT.price,
          items: [baseItem],
        },
  };
}

export function createInitialEvents(
  scenarioId: TrackingScenarioId,
  fixApplied = false
): DataLayerEntry[] {
  if (scenarioId === 'duplicate-purchase') {
    const entries: DataLayerEntry[] = [
      {
        id: 'evt-1',
        event: 'view_item',
        timestampLabel: formatStepTime(0),
        payload: buildEcommercePayload('view_item', scenarioId, fixApplied),
        status: 'ok',
        highlightKeys: [],
      },
      {
        id: 'evt-2',
        event: 'add_to_cart',
        timestampLabel: formatStepTime(1),
        payload: buildEcommercePayload('add_to_cart', scenarioId, fixApplied),
        status: 'ok',
        highlightKeys: [],
      },
      {
        id: 'evt-3',
        event: 'purchase',
        timestampLabel: formatStepTime(2),
        payload: buildEcommercePayload('purchase', scenarioId, fixApplied),
        status: fixApplied ? 'ok' : 'warning',
        highlightKeys: fixApplied ? ['transaction_id'] : ['value'],
        note: fixApplied
          ? {
              en: 'Deduplicated with transaction_id and stored in sessionStorage.',
              vi: 'Đã gắn transaction_id và lưu cờ chống trùng trong sessionStorage.',
            }
          : {
              en: 'Missing transaction_id in ecommerce payload.',
              vi: 'Thiếu trường transaction_id trong payload ecommerce.',
            },
      },
    ];

    if (!fixApplied) {
      entries.push({
        id: 'evt-4',
        event: 'purchase',
        timestampLabel: formatStepTime(3),
        payload: {
          ...buildEcommercePayload('purchase', scenarioId, false),
          _trigger_source: 'thank_you_page_reload',
        },
        status: 'warning',
        highlightKeys: ['_trigger_source', 'value'],
        note: {
          en: 'Page refresh fired a second unguarded conversion (+$120 inflated).',
          vi: 'Khách F5 trang cảm ơn làm bắn trùng chuyển đổi lần 2 (+$120 ảo).',
        },
      });
    } else {
      entries.push({
        id: 'evt-4',
        event: 'purchase_suppressed',
        timestampLabel: formatStepTime(3),
        payload: {
          event: 'purchase_suppressed',
          reason: 'already_recorded_in_session',
          transaction_id: SAMPLE_PRODUCT.orderId,
        },
        status: 'deduped',
        highlightKeys: ['transaction_id', 'reason'],
        note: {
          en: 'Thank-you refresh detected — duplicate purchase safely suppressed.',
          vi: 'Phát hiện F5 trang cảm ơn — đã chặn bắn trùng chuyển đổi an toàn.',
        },
      });
    }

    return entries;
  }

  if (scenarioId === 'consent-blocked') {
    const entries: DataLayerEntry[] = [
      {
        id: 'evt-1',
        event: 'consent_default',
        timestampLabel: formatStepTime(0),
        payload: fixApplied
          ? {
              event: 'consent_default',
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500,
              url_passthrough: true,
            }
          : {
              event: 'consent_default',
              ad_storage: 'denied',
              analytics_storage: 'denied',
            },
        status: fixApplied ? 'ok' : 'blocked',
        highlightKeys: fixApplied
          ? ['wait_for_update', 'url_passthrough']
          : ['ad_storage', 'analytics_storage'],
        note: fixApplied
          ? {
              en: 'Consent Mode v2 defaults configured with wait_for_update and url_passthrough.',
              vi: 'Đã cấu hình Consent Mode v2 mặc định với wait_for_update và url_passthrough.',
            }
          : {
              en: 'ad_storage denied with no wait_for_update or CMP consent_update hook.',
              vi: 'ad_storage bị từ chối và thiếu wait_for_update lẫn hook consent_update.',
            },
      },
    ];

    if (fixApplied) {
      entries.push({
        id: 'evt-2',
        event: 'consent_update',
        timestampLabel: formatStepTime(1),
        payload: {
          event: 'consent_update',
          ad_storage: 'granted',
          ad_user_data: 'granted',
          ad_personalization: 'granted',
          analytics_storage: 'granted',
        },
        status: 'ok',
        highlightKeys: ['ad_storage', 'ad_user_data', 'ad_personalization'],
        note: {
          en: 'CMP granted Consent Mode v2 signals before conversion tags fired.',
          vi: 'CMP cập nhật tín hiệu Consent Mode v2 hợp lệ trước khi bắn thẻ chuyển đổi.',
        },
      });
    }

    entries.push(
      {
        id: 'evt-3',
        event: 'view_item',
        timestampLabel: formatStepTime(2),
        payload: buildEcommercePayload('view_item', scenarioId, fixApplied),
        status: fixApplied ? 'ok' : 'blocked',
        highlightKeys: [],
      },
      {
        id: 'evt-4',
        event: 'purchase',
        timestampLabel: formatStepTime(3),
        payload: buildEcommercePayload('purchase', scenarioId, fixApplied),
        status: fixApplied ? 'ok' : 'blocked',
        highlightKeys: ['transaction_id'],
        note: fixApplied
          ? {
              en: 'Conversion attributed cleanly with gclid & Consent Mode v2 granted.',
              vi: 'Ghi nhận chuyển đổi chuẩn với đầy đủ gclid và tín hiệu Consent Mode v2.',
            }
          : {
              en: 'AW-10948271 blocked silently — ad_storage remained denied.',
              vi: 'Thẻ AW-10948271 bị chặn im lặng vì ad_storage vẫn ở trạng thái denied.',
            },
      }
    );

    return entries;
  }

  // healthy-setup
  return [
    {
      id: 'evt-1',
      event: 'consent_update',
      timestampLabel: formatStepTime(0),
      payload: {
        event: 'consent_update',
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted',
      },
      status: 'ok',
      highlightKeys: ['ad_storage', 'analytics_storage'],
    },
    {
      id: 'evt-2',
      event: 'view_item',
      timestampLabel: formatStepTime(1),
      payload: buildEcommercePayload('view_item', scenarioId, true),
      status: 'ok',
      highlightKeys: [],
    },
    {
      id: 'evt-3',
      event: 'add_to_cart',
      timestampLabel: formatStepTime(2),
      payload: buildEcommercePayload('add_to_cart', scenarioId, true),
      status: 'ok',
      highlightKeys: [],
    },
    {
      id: 'evt-4',
      event: 'purchase',
      timestampLabel: formatStepTime(3),
      payload: buildEcommercePayload('purchase', scenarioId, true),
      status: 'ok',
      highlightKeys: ['transaction_id'],
    },
  ];
}

export function pushFunnelEvent(
  events: DataLayerEntry[],
  eventName: FunnelEventName,
  scenarioId: TrackingScenarioId,
  fixApplied: boolean
): DataLayerEntry[] {
  const nextIndex = events.length;
  const id = `evt-${nextIndex + 1}`;
  const timestampLabel = formatStepTime(nextIndex);

  const hasRecordedPurchase = events.some((entry) => entry.event === 'purchase');

  if (
    eventName === 'purchase' &&
    hasRecordedPurchase &&
    (scenarioId === 'healthy-setup' || fixApplied)
  ) {
    return [
      ...events,
      {
        id,
        event: 'purchase_suppressed',
        timestampLabel,
        payload: {
          event: 'purchase_suppressed',
          reason: 'already_recorded_in_session',
          transaction_id: SAMPLE_PRODUCT.orderId,
        },
        status: 'deduped',
        highlightKeys: ['transaction_id', 'reason'],
        note: {
          en: 'Duplicate purchase prevented by transaction_id + session guard.',
          vi: 'Đã ngăn bắn trùng purchase nhờ transaction_id và cờ session.',
        },
      },
    ];
  }

  if (scenarioId === 'consent-blocked' && !fixApplied) {
    return [
      ...events,
      {
        id,
        event: eventName,
        timestampLabel,
        payload: buildEcommercePayload(eventName, scenarioId, false),
        status: 'blocked',
        highlightKeys: eventName === 'purchase' ? ['transaction_id'] : [],
        note: {
          en: 'Blocked because ad_storage & analytics_storage are denied.',
          vi: 'Bị chặn vì ad_storage và analytics_storage đang ở trạng thái denied.',
        },
      },
    ];
  }

  if (scenarioId === 'duplicate-purchase' && !fixApplied && eventName === 'purchase') {
    return [
      ...events,
      {
        id,
        event: 'purchase',
        timestampLabel,
        payload: {
          ...buildEcommercePayload('purchase', scenarioId, false),
          ...(hasRecordedPurchase ? { _trigger_source: 'thank_you_page_reload' } : {}),
        },
        status: 'warning',
        highlightKeys: hasRecordedPurchase ? ['_trigger_source', 'value'] : ['value'],
        note: hasRecordedPurchase
          ? {
              en: 'Duplicate conversion fired without transaction_id.',
              vi: 'Bắn trùng chuyển đổi lần nữa mà không có transaction_id.',
            }
          : {
              en: 'Purchase fired without transaction_id — cannot deduplicate.',
              vi: 'Bắn purchase nhưng thiếu transaction_id — không thể khử trùng.',
            },
      },
    ];
  }

  return [
    ...events,
    {
      id,
      event: eventName,
      timestampLabel,
      payload: buildEcommercePayload(eventName, scenarioId, fixApplied),
      status: 'ok',
      highlightKeys: eventName === 'purchase' ? ['transaction_id'] : [],
    },
  ];
}

export function getScenarioDefinitions(locale: Locale): ScenarioDefinition[] {
  if (locale === 'vi') {
    return [
      {
        id: 'duplicate-purchase',
        tabLabel: 'Trùng đơn & thiếu transaction_id',
        shortTag: 'LỖI PHỔ BIẾN #1',
        summary:
          'Trang cảm ơn bắn lại sự kiện purchase khi khách F5 mà không gửi transaction_id, làm phồng doanh thu và sai lệch Smart Bidding.',
      },
      {
        id: 'consent-blocked',
        tabLabel: 'Consent Mode v2 chặn thẻ',
        shortTag: 'LỖI PHỔ BIẾN #2',
        summary:
          'Cấu hình ad_storage="denied" nhưng thiếu wait_for_update và consent_update làm thẻ Google Ads bị chặn im lặng, mất ghi nhận chuyển đổi.',
      },
      {
        id: 'healthy-setup',
        tabLabel: 'Cấu hình GA4 + Ads chuẩn',
        shortTag: 'CHUẨN TRIỂN KHAI',
        summary:
          'Đầy đủ schema ecommerce GA4, mã đơn hàng khử trùng và tín hiệu Consent Mode v2 — cả 3 thẻ ghi nhận sạch sẽ.',
      },
    ];
  }

  return [
    {
      id: 'duplicate-purchase',
      tabLabel: 'Duplicate Purchase / Missing ID',
      shortTag: 'COMMON BUG #1',
      summary:
        'Thank-you page reloads re-fire purchase without a transaction_id, inflating Google Ads revenue and distorting Smart Bidding.',
    },
    {
      id: 'consent-blocked',
      tabLabel: 'Consent Mode v2 Blocking Tags',
      shortTag: 'COMMON BUG #2',
      summary:
        'ad_storage stays denied with no wait_for_update or CMP consent_update call, silently dropping Google Ads conversions.',
    },
    {
      id: 'healthy-setup',
      tabLabel: 'Verified GA4 + Ads Setup',
      shortTag: 'PRODUCTION BASELINE',
      summary:
        'Complete GA4 ecommerce schema, deduplicated transaction_id, and valid Consent Mode v2 signals—every tag verified.',
    },
  ];
}

export function evaluateAuditState(
  scenarioId: TrackingScenarioId,
  events: DataLayerEntry[],
  fixApplied: boolean,
  locale: Locale
): TrackingAuditResult {
  const isVi = locale === 'vi';
  const purchaseEvents = events.filter((e) => e.event === 'purchase');
  const funnelEvents = events.filter(
    (e) => e.event === 'view_item' || e.event === 'add_to_cart' || e.event === 'purchase'
  );
  const purchaseFireCount = purchaseEvents.length;
  const expectedRevenue = purchaseFireCount > 0 ? SAMPLE_PRODUCT.price : 0;

  if (scenarioId === 'duplicate-purchase') {
    const missingTxCount = purchaseEvents.filter((entry) => {
      const ecom = entry.payload.ecommerce as Record<string, unknown> | undefined;
      return !ecom || typeof ecom.transaction_id !== 'string' || !ecom.transaction_id;
    }).length;
    const hasDuplicate = purchaseFireCount > 1;
    const hasBug = !fixApplied && (missingTxCount > 0 || hasDuplicate);

    const reportedRevenue = hasBug
      ? purchaseFireCount * SAMPLE_PRODUCT.price
      : expectedRevenue;

    const issues: AuditIssue[] = [];
    if (hasBug && missingTxCount > 0) {
      issues.push({
        severity: 'warning',
        code: 'MISSING_TRANSACTION_ID',
        title: isVi
          ? 'Thiếu transaction_id trong sự kiện purchase'
          : 'Missing transaction_id on purchase event',
        impact: isVi
          ? 'Google Ads và GA4 không thể tự khử trùng đơn hàng khi người dùng tải lại trang.'
          : 'Google Ads and GA4 cannot deduplicate orders when a buyer reloads the receipt page.',
      });
    }
    if (hasBug && hasDuplicate) {
      issues.push({
        severity: 'error',
        code: 'DUPLICATE_CONVERSION',
        title: isVi
          ? `Ghi nhận trùng ${purchaseFireCount}× đơn hàng ($${reportedRevenue} thay vì $${expectedRevenue})`
          : `Duplicate conversion fired ${purchaseFireCount}× ($${reportedRevenue} vs $${expectedRevenue} actual)`,
        impact: isVi
          ? 'ROAS bị thổi phồng gấp đôi khiến thuật toán Smart Bidding đặt giá thầu sai mục tiêu.'
          : 'Inflated ROAS misleads Smart Bidding and wastes ad spend on phantom revenue.',
      });
    }

    const tags: TagAuditRow[] = [
      {
        tagId: 'GTM-M4N2K9',
        platform: 'Google Tag Manager',
        status: events.length > 0 ? 'verified' : 'idle',
        fireCount: events.length,
        summary: isVi
          ? `Container đã nạp (${events.length} sự kiện trong dataLayer)`
          : `Container loaded (${events.length} dataLayer pushes)`,
      },
      {
        tagId: 'G-8X4KL2026',
        platform: 'Google Analytics 4',
        status:
          funnelEvents.length === 0
            ? 'idle'
            : hasBug
              ? 'warning'
              : 'verified',
        fireCount: funnelEvents.length,
        summary: hasBug
          ? isVi
            ? 'Nhận sự kiện nhưng thiếu transaction_id để đối soát'
            : 'Events received, but missing transaction_id for deduplication'
          : isVi
            ? 'Đủ schema ecommerce GA4 + mã đơn hàng hợp lệ'
            : 'Valid GA4 ecommerce schema with transaction_id',
      },
      {
        tagId: 'AW-10948271',
        platform: 'Google Ads Conversion',
        status:
          purchaseFireCount === 0
            ? 'idle'
            : hasBug
              ? 'warning'
              : 'verified',
        fireCount: purchaseFireCount,
        summary:
          purchaseFireCount === 0
            ? isVi
              ? 'Chờ sự kiện purchase để kích hoạt thẻ chuyển đổi'
              : 'Waiting for purchase event to trigger conversion'
            : hasBug
              ? isVi
                ? `Bắn ${purchaseFireCount} lần ($${reportedRevenue}) — doanh thu bị nhân bản`
                : `Fired ${purchaseFireCount}× ($${reportedRevenue}) — inflated conversion value`
              : isVi
                ? `Ghi nhận đúng 1× ($${reportedRevenue}) — đã khử trùng theo mã đơn`
                : `Recorded 1× ($${reportedRevenue}) — deduplicated by order ID`,
      },
    ];

    return {
      overallStatus: hasBug ? 'warning' : purchaseFireCount > 0 ? 'verified' : 'idle',
      reportedRevenue,
      expectedRevenue,
      purchaseFireCount,
      tags,
      issues,
      rootCause: isVi
        ? 'Script trang cảm ơn đẩy sự kiện purchase vào dataLayer mỗi lần tải trang mà không truyền transaction_id và không kiểm tra cờ session.'
        : 'The thank-you page pushes purchase on every load without passing transaction_id or guarding against reloads.',
      fixSummary: isVi
        ? 'Truyền transaction_id duy nhất vào payload ecommerce và chặn bắn lại phía client bằng sessionStorage.'
        : 'Pass the unique transaction_id in the ecommerce payload and guard receipt reloads via sessionStorage.',
      fixDiff: {
        filename: 'checkout-confirmation.js',
        removedLines: [
          "dataLayer.push({ event: 'purchase', ecommerce: { currency: 'USD', value: 120 } });",
        ],
        addedLines: [
          "const key = `conv_sent_${order.id}`;",
          'if (!sessionStorage.getItem(key)) {',
          "  dataLayer.push({ event: 'purchase', ecommerce: { transaction_id: order.id, currency: 'USD', value: 120, items } });",
          "  sessionStorage.setItem(key, '1');",
          '}',
        ],
      },
    };
  }

  if (scenarioId === 'consent-blocked') {
    const hasConsentGrant = events.some(
      (entry) =>
        entry.event === 'consent_update' && entry.payload.ad_storage === 'granted'
    );
    const isBlocked = !fixApplied && !hasConsentGrant;
    const reportedRevenue = isBlocked ? 0 : expectedRevenue;

    const issues: AuditIssue[] = isBlocked
      ? [
          {
            severity: 'error',
            code: 'CONSENT_AD_STORAGE_DENIED',
            title: isVi
              ? 'Thẻ Google Ads bị chặn do ad_storage = "denied"'
              : 'Google Ads tag blocked: ad_storage remained "denied"',
            impact: isVi
              ? `Mất 100% ghi nhận chuyển đổi ($0 báo cáo / $${expectedRevenue} thực tế) dù khách đã đồng ý cookie.`
              : `100% conversion attribution lost ($0 reported / $${expectedRevenue} actual) due to missing consent update hook.`,
          },
          {
            severity: 'warning',
            code: 'MISSING_WAIT_FOR_UPDATE',
            title: isVi
              ? 'Thiếu wait_for_update & url_passthrough trong Consent Mode v2'
              : 'Missing wait_for_update & url_passthrough in Consent Mode v2',
            impact: isVi
              ? 'Thẻ chạy trước khi banner đồng ý kịp phản hồi và đánh rơi tham số gclid giữa các trang.'
              : 'Tags fire before the CMP resolves and gclid click parameters are stripped across navigation.',
          },
        ]
      : [];

    const tags: TagAuditRow[] = [
      {
        tagId: 'GTM-M4N2K9',
        platform: 'Google Tag Manager',
        status: events.length > 0 ? 'verified' : 'idle',
        fireCount: events.length,
        summary: isVi
          ? `Container đã nạp (${events.length} sự kiện trong dataLayer)`
          : `Container loaded (${events.length} dataLayer pushes)`,
      },
      {
        tagId: 'G-8X4KL2026',
        platform: 'Google Analytics 4',
        status:
          funnelEvents.length === 0
            ? 'idle'
            : isBlocked
              ? 'blocked'
              : 'verified',
        fireCount: isBlocked ? 0 : funnelEvents.length,
        summary: isBlocked
          ? isVi
            ? 'Bị chặn lưu cookie đo lường (analytics_storage = denied)'
            : 'Blocked from storage measurement (analytics_storage = denied)'
          : isVi
            ? 'Đo lường hợp lệ sau khi nhận tín hiệu consent_update'
            : 'Measuring cleanly after consent_update resolved',
      },
      {
        tagId: 'AW-10948271',
        platform: 'Google Ads Conversion',
        status:
          purchaseFireCount === 0
            ? 'idle'
            : isBlocked
              ? 'blocked'
              : 'verified',
        fireCount: isBlocked ? 0 : purchaseFireCount,
        summary:
          purchaseFireCount === 0
            ? isVi
              ? 'Chờ sự kiện purchase'
              : 'Waiting for purchase event'
            : isBlocked
              ? isVi
                ? 'BỊ CHẶN — 0 chuyển đổi được gửi về Google Ads'
                : 'BLOCKED — 0 conversions sent to Google Ads'
              : isVi
                ? `Ghi nhận 1× ($${reportedRevenue}) với Consent Mode v2 đầy đủ`
                : `Recorded 1× ($${reportedRevenue}) with full Consent Mode v2`,
      },
    ];

    return {
      overallStatus: isBlocked ? 'blocked' : purchaseFireCount > 0 ? 'verified' : 'idle',
      reportedRevenue,
      expectedRevenue,
      purchaseFireCount: isBlocked ? 0 : purchaseFireCount,
      tags,
      issues,
      rootCause: isVi
        ? 'Lệnh consent mặc định đặt ad_storage: "denied" nhưng không khai báo wait_for_update và không gọi gtag("consent", "update", ...) khi CMP được chấp thuận.'
        : 'Default consent sets ad_storage: "denied" without wait_for_update or a CMP callback invoking gtag("consent", "update", ...).',
      fixSummary: isVi
        ? 'Bổ sung đầy đủ 4 tham số Consent Mode v2 (ad_user_data, ad_personalization), bật wait_for_update: 500 + url_passthrough và nối sự kiện CMP.'
        : 'Add all 4 Consent Mode v2 signals (ad_user_data, ad_personalization), enable wait_for_update: 500 + url_passthrough, and wire the CMP update.',
      fixDiff: {
        filename: 'consent-mode-v2.js',
        removedLines: [
          "gtag('consent', 'default', { ad_storage: 'denied', analytics_storage: 'denied' });",
        ],
        addedLines: [
          "gtag('consent', 'default', {",
          "  ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',",
          "  analytics_storage: 'denied', wait_for_update: 500",
          '});',
          "gtag('set', 'url_passthrough', true);",
          "cmp.onAccept(() => gtag('consent', 'update', { ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted', analytics_storage: 'granted' }));",
        ],
      },
    };
  }

  // healthy-setup
  const tags: TagAuditRow[] = [
    {
      tagId: 'GTM-M4N2K9',
      platform: 'Google Tag Manager',
      status: events.length > 0 ? 'verified' : 'idle',
      fireCount: events.length,
      summary: isVi
        ? `Container hoạt động ổn định (${events.length} sự kiện)`
        : `Container healthy (${events.length} dataLayer pushes)`,
    },
    {
      tagId: 'G-8X4KL2026',
      platform: 'Google Analytics 4',
      status: funnelEvents.length > 0 ? 'verified' : 'idle',
      fireCount: funnelEvents.length,
      summary: isVi
        ? `Ghi nhận đủ ${funnelEvents.length} sự kiện ecommerce chuẩn GA4`
        : `Captured ${funnelEvents.length} valid GA4 ecommerce events`,
    },
    {
      tagId: 'AW-10948271',
      platform: 'Google Ads Conversion',
      status: purchaseFireCount > 0 ? 'verified' : 'idle',
      fireCount: purchaseFireCount,
      summary:
        purchaseFireCount > 0
          ? isVi
            ? `Ghi nhận đúng 1× ($${expectedRevenue}) · mã đơn ${SAMPLE_PRODUCT.orderId}`
            : `Recorded 1× ($${expectedRevenue}) · order ${SAMPLE_PRODUCT.orderId}`
          : isVi
            ? 'Sẵn sàng ghi nhận khi có sự kiện purchase'
            : 'Ready to record on purchase event',
    },
  ];

  return {
    overallStatus: purchaseFireCount > 0 ? 'verified' : 'idle',
    reportedRevenue: expectedRevenue,
    expectedRevenue,
    purchaseFireCount,
    tags,
    issues: [],
    rootCause: isVi
      ? 'Không phát hiện lỗi. Toàn bộ sự kiện mang đúng cấu trúc ecommerce GA4, có transaction_id và tín hiệu Consent Mode v2 hợp lệ.'
      : 'No tracking defects detected. Every event carries valid GA4 ecommerce fields, transaction_id deduplication, and Consent Mode v2 signals.',
    fixSummary: isVi
      ? 'Hệ thống đang đạt chuẩn triển khai production.'
      : 'Configuration matches production verification standards.',
    fixDiff: {
      filename: 'verified-ecommerce.js',
      removedLines: [],
      addedLines: [
        "dataLayer.push({ ecommerce: null }); // Clear previous ecommerce object",
        "dataLayer.push({ event: 'purchase', ecommerce: { transaction_id: 'ORD-2026-8419', currency: 'USD', value: 120, items } });",
      ],
    },
  };
}
