'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  SAMPLE_PRODUCT,
  TRACKING_SCENARIO_IDS,
  createInitialEvents,
  evaluateAuditState,
  getScenarioDefinitions,
  pushFunnelEvent,
  type DataLayerEntry,
  type EventRowStatus,
  type FunnelEventName,
  type TagStatusKind,
  type TrackingScenarioId,
} from '@/lib/tracking-lab';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

function getStatusBadge(status: TagStatusKind, isVi: boolean): {
  label: string;
  symbol: string;
  toneClass: string;
} {
  switch (status) {
    case 'verified':
      return {
        label: isVi ? 'ĐẠT CHUẨN' : 'VERIFIED',
        symbol: 'OK',
        toneClass: 'border-[var(--success)] text-[var(--success)]',
      };
    case 'warning':
      return {
        label: isVi ? 'CẢNH BÁO' : 'WARNING',
        symbol: '!',
        toneClass: 'border-[var(--accent-text)] text-[var(--accent-text)]',
      };
    case 'blocked':
      return {
        label: isVi ? 'BỊ CHẶN' : 'BLOCKED',
        symbol: '×',
        toneClass: 'border-[var(--error)] text-[var(--error)]',
      };
    default:
      return {
        label: isVi ? 'CHỜ SỰ KIỆN' : 'IDLE',
        symbol: '–',
        toneClass: 'border-[var(--border-strong)] text-[var(--ink-muted)]',
      };
  }
}

function getEventRowTone(status: EventRowStatus, isVi: boolean): {
  label: string;
  toneClass: string;
} {
  switch (status) {
    case 'ok':
      return {
        label: isVi ? 'Hợp lệ' : 'Valid',
        toneClass: 'text-[var(--success)]',
      };
    case 'deduped':
      return {
        label: isVi ? 'Đã khử trùng' : 'Deduped',
        toneClass: 'text-[var(--success)]',
      };
    case 'warning':
      return {
        label: isVi ? 'Cảnh báo' : 'Warning',
        toneClass: 'text-[var(--accent-text)]',
      };
    case 'blocked':
      return {
        label: isVi ? 'Bị chặn' : 'Blocked',
        toneClass: 'text-[var(--error)]',
      };
  }
}

export default function TrackingAuditLabSection() {
  const { locale, copy } = useLanguage();
  const isVi = locale === 'vi';
  const scenarios = useMemo(() => getScenarioDefinitions(locale), [locale]);

  const [scenarioId, setScenarioId] = useState<TrackingScenarioId>('duplicate-purchase');
  const [fixApplied, setFixApplied] = useState(false);
  const [events, setEvents] = useState<DataLayerEntry[]>(() =>
    createInitialEvents('duplicate-purchase', false)
  );
  const [selectedEventId, setSelectedEventId] = useState<string>('evt-4');
  const [announcement, setAnnouncement] = useState('');
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const audit = useMemo(
    () => evaluateAuditState(scenarioId, events, fixApplied, locale),
    [scenarioId, events, fixApplied, locale]
  );

  const activeScenario =
    scenarios.find((item) => item.id === scenarioId) ?? scenarios[0];

  const selectedEntry =
    events.find((entry) => entry.id === selectedEventId) ?? events[events.length - 1];

  const selectScenario = (nextId: TrackingScenarioId) => {
    const nextFix = nextId === 'healthy-setup';
    const nextEvents = createInitialEvents(nextId, nextFix);
    setScenarioId(nextId);
    setFixApplied(nextFix);
    setEvents(nextEvents);
    setSelectedEventId(nextEvents[nextEvents.length - 1]?.id ?? '');
    const match = scenarios.find((s) => s.id === nextId);
    setAnnouncement(
      isVi
        ? `Đã chuyển sang kịch bản: ${match?.tabLabel ?? nextId}`
        : `Switched scenario to: ${match?.tabLabel ?? nextId}`
    );
  };

  const handleToggleFix = () => {
    if (scenarioId === 'healthy-setup') return;
    const nextFix = !fixApplied;
    const rebuilt = createInitialEvents(scenarioId, nextFix);
    setFixApplied(nextFix);
    setEvents(rebuilt);
    setSelectedEventId(rebuilt[rebuilt.length - 1]?.id ?? '');
    setAnnouncement(
      nextFix
        ? isVi
          ? 'Đã áp dụng bản vá sản xuất — trạng thái thẻ đã cập nhật.'
          : 'Applied production fix — tag audit status updated.'
        : isVi
          ? 'Đã quay lại cấu hình lỗi ban đầu.'
          : 'Reverted to unpatched scenario.'
    );
  };

  const handleTriggerEvent = (eventName: FunnelEventName) => {
    const nextEvents = pushFunnelEvent(events, eventName, scenarioId, fixApplied);
    const pushed = nextEvents[nextEvents.length - 1];
    setEvents(nextEvents);
    if (pushed) {
      setSelectedEventId(pushed.id);
      setAnnouncement(
        isVi
          ? `Đã đẩy sự kiện ${pushed.event} vào window.dataLayer.`
          : `Pushed ${pushed.event} to window.dataLayer.`
      );
    }
  };

  const handleReset = () => {
    const nextFix = scenarioId === 'healthy-setup' ? true : fixApplied;
    const fresh = createInitialEvents(scenarioId, nextFix);
    setEvents(fresh);
    setSelectedEventId(fresh[fresh.length - 1]?.id ?? '');
    setAnnouncement(
      isVi ? 'Đã đặt lại luồng sự kiện mẫu.' : 'Reset sample dataLayer stream.'
    );
  };

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      nextIndex = (index + 1) % TRACKING_SCENARIO_IDS.length;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      nextIndex =
        (index - 1 + TRACKING_SCENARIO_IDS.length) % TRACKING_SCENARIO_IDS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = TRACKING_SCENARIO_IDS.length - 1;
    }
    if (nextIndex === null) return;
    event.preventDefault();
    selectScenario(TRACKING_SCENARIO_IDS[nextIndex]);
    tabRefs.current[nextIndex]?.focus();
  };

  const overallBadge = getStatusBadge(audit.overallStatus, isVi);

  const funnelButtons: Array<{ event: FunnelEventName; step: string; label: string }> = [
    { event: 'view_item', step: '01', label: 'view_item' },
    { event: 'add_to_cart', step: '02', label: 'add_to_cart' },
    {
      event: 'purchase',
      step: '03',
      label:
        scenarioId === 'duplicate-purchase' && !fixApplied
          ? isVi
            ? 'purchase (F5)'
            : 'purchase (Reload)'
          : 'purchase',
    },
  ];

  const jsonLines = selectedEntry
    ? JSON.stringify(selectedEntry.payload, null, 2).split('\n')
    : [];

  return (
    <section
      id="tracking-lab"
      aria-labelledby="tracking-lab-heading"
      className="print:hidden py-16 sm:py-24 border-b border-[var(--border)]"
    >
      <SectionHeader
        id="tracking-lab-heading"
        title={copy.trackingLabSection.title}
        description={copy.trackingLabSection.description}
      />

      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>

      {/* Scenario selector tabs */}
      <div className="mb-6 max-w-full overflow-x-auto pb-1">
        <div
          role="tablist"
          aria-label={isVi ? 'Chọn kịch bản kiểm toán tracking' : 'Select tracking audit scenario'}
          className="inline-flex items-stretch rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] divide-x divide-[var(--border)] overflow-hidden"
        >
          {scenarios.map((scenario, index) => {
            const isActive = scenario.id === scenarioId;
            return (
              <button
                key={scenario.id}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                id={`lab-tab-${scenario.id}`}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls="tracking-lab-panel"
                tabIndex={isActive ? 0 : -1}
                onClick={() => selectScenario(scenario.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`min-h-[44px] px-4 py-2 text-[length:var(--text-sm)] whitespace-nowrap shrink-0 ui-ease transition-[color,background-color] duration-200 ease-[var(--ease-out-smooth)] focus-visible:outline-2 focus-visible:-outline-offset-2 ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-fg)] font-semibold focus-visible:outline-current'
                    : 'bg-transparent text-[var(--ink-secondary)] font-medium hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] focus-visible:outline-[var(--accent-text)]'
                }`}
              >
                {scenario.tabLabel}
              </button>
            );
          })}
        </div>
      </div>

      {/* Interactive Workbench */}
      <div
        id="tracking-lab-panel"
        role="tabpanel"
        aria-labelledby={`lab-tab-${scenarioId}`}
        className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] overflow-hidden"
      >
        {/* Status bar */}
        <div className="px-4 sm:px-6 py-4 border-b border-[var(--border)] bg-[var(--surface-subtle)] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-[length:var(--text-sm)] font-mono text-[var(--accent-text)] font-semibold">
                {activeScenario.shortTag}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[var(--radius-control)] border font-mono text-[0.75rem] font-semibold tracking-wide ${overallBadge.toneClass}`}
              >
                <span aria-hidden="true">[{overallBadge.symbol}]</span>
                <span>{overallBadge.label}</span>
              </span>
            </div>
            <p className="mt-1.5 text-[length:var(--text-sm)] text-[var(--ink-secondary)] max-w-[68ch]">
              {activeScenario.summary}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0 tabular-nums font-mono text-[length:var(--text-sm)]">
            <div className="px-3 py-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)]">
              <span className="text-[var(--ink-muted)]">
                {isVi ? 'Ads báo cáo: ' : 'Ads Reported: '}
              </span>
              <span
                className={
                  audit.reportedRevenue !== audit.expectedRevenue
                    ? 'font-semibold text-[var(--error)]'
                    : 'font-semibold text-[var(--success)]'
                }
              >
                ${audit.reportedRevenue}
              </span>
              <span className="text-[var(--ink-muted)]">
                {' '}
                / ${audit.expectedRevenue}
              </span>
            </div>
          </div>
        </div>

        {/* Main 2-column inspector grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-[var(--border)]">
          {/* Left column: Storefront simulator + Diagnosis & Fix */}
          <div className="lg:col-span-5 p-4 sm:p-6 flex flex-col gap-6">
            <div>
              <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                {isVi ? '1. Giả lập cửa hàng & bắn sự kiện' : '1. Simulated Storefront Funnel'}
              </p>

              <div className="mt-3 p-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)]">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)]">
                    {SAMPLE_PRODUCT.item_name}
                  </h3>
                  <span className="font-mono text-[length:var(--text-sm)] font-semibold text-[var(--ink)] tabular-nums">
                    ${SAMPLE_PRODUCT.price}.00 {SAMPLE_PRODUCT.currency}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[0.75rem] text-[var(--ink-muted)] tabular-nums">
                  SKU: {SAMPLE_PRODUCT.item_id} · Order #{SAMPLE_PRODUCT.orderId}
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2">
                  {funnelButtons.map((btn) => (
                    <button
                      key={btn.event}
                      type="button"
                      onClick={() => handleTriggerEvent(btn.event)}
                      className="min-h-[44px] px-3 py-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--surface)] text-left font-mono text-[0.8125rem] text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                    >
                      <span className="block text-[0.6875rem] text-[var(--accent-text)]">
                        {btn.step}
                      </span>
                      <span className="block truncate font-semibold">{btn.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action controls */}
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                {scenarioId !== 'healthy-setup' && (
                  <button
                    type="button"
                    aria-pressed={fixApplied}
                    onClick={handleToggleFix}
                    className={`min-h-[44px] px-4 py-2 rounded-[var(--radius-control)] text-[length:var(--text-sm)] font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                      fixApplied
                        ? 'border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] hover:bg-[var(--surface-hover)]'
                        : 'bg-[var(--accent)] text-[var(--accent-fg)] hover:bg-[var(--accent-hover)]'
                    }`}
                  >
                    {fixApplied
                      ? isVi
                        ? 'Quay lại lỗi ban đầu'
                        : 'Revert to Broken State'
                      : isVi
                        ? 'Áp dụng bản vá Production'
                        : 'Apply Production Fix'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] px-3.5 py-2 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-transparent text-[length:var(--text-sm)] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink)] hover:bg-[var(--surface-hover)] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                >
                  {isVi ? 'Đặt lại mẫu' : 'Reset'}
                </button>
              </div>
            </div>

            {/* Diagnosis & Fix Diff */}
            <div className="pt-5 border-t border-[var(--border)] space-y-4">
              <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                {isVi ? '2. Chẩn đoán & Bản vá kỹ thuật' : '2. Audit Diagnosis & Fix Diff'}
              </p>

              {audit.issues.length > 0 ? (
                <ul className="space-y-2.5">
                  {audit.issues.map((issue) => (
                    <li
                      key={issue.code}
                      className={`p-3 rounded-[var(--radius-control)] bg-[var(--bg)] border border-[var(--border)] border-l-2 ${
                        issue.severity === 'error'
                          ? 'border-l-[var(--error)]'
                          : 'border-l-[var(--accent-text)]'
                      }`}
                    >
                      <p className="font-mono text-[0.75rem] text-[var(--ink-muted)]">
                        {issue.code}
                      </p>
                      <p className="mt-0.5 text-[length:var(--text-sm)] font-semibold text-[var(--ink)]">
                        {issue.title}
                      </p>
                      <p className="mt-1 text-[length:var(--text-sm)] text-[var(--ink-secondary)] leading-relaxed">
                        {issue.impact}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-3.5 rounded-[var(--radius-control)] bg-[var(--bg)] border border-[var(--border)] border-l-2 border-l-[var(--success)]">
                  <p className="text-[length:var(--text-sm)] font-semibold text-[var(--success)]">
                    {isVi
                      ? '[OK] Tất cả kiểm tra tracking đều đạt chuẩn'
                      : '[OK] All conversion & consent checks passed'}
                  </p>
                  <p className="mt-1 text-[length:var(--text-sm)] text-[var(--ink-secondary)] leading-relaxed">
                    {audit.fixSummary}
                  </p>
                </div>
              )}

              <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
                <div className="px-3 py-1.5 border-b border-[var(--border)] bg-[var(--surface-subtle)] flex items-center justify-between gap-2">
                  <span className="font-mono text-[0.75rem] text-[var(--ink-secondary)]">
                    {audit.fixDiff.filename}
                  </span>
                  <span className="font-mono text-[0.75rem] text-[var(--ink-muted)]">
                    {fixApplied || scenarioId === 'healthy-setup'
                      ? isVi
                        ? 'ĐANG ÁP DỤNG'
                        : 'ACTIVE'
                      : isVi
                        ? 'ĐỀ XUẤT VÁ'
                        : 'PROPOSED FIX'}
                  </span>
                </div>
                <pre className="p-3 overflow-x-auto font-mono text-[0.75rem] leading-[1.6]">
                  {audit.fixDiff.removedLines.map((line) => (
                    <code key={`rem-${line}`} className="block text-[var(--error)]">
                      - {line}
                    </code>
                  ))}
                  {audit.fixDiff.addedLines.map((line) => (
                    <code key={`add-${line}`} className="block text-[var(--success)]">
                      + {line}
                    </code>
                  ))}
                </pre>
              </div>
            </div>
          </div>

          {/* Right column: Live Tag Status + dataLayer Event Stream & JSON Inspector */}
          <div className="lg:col-span-7 p-4 sm:p-6 flex flex-col gap-6 min-w-0">
            {/* Live Tag Status */}
            <div>
              <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                {isVi ? '3. Trạng thái thẻ trực tiếp (Tag Assistant)' : '3. Live Tag Inspector'}
              </p>

              <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {audit.tags.map((tag) => {
                  const badge = getStatusBadge(tag.status, isVi);
                  return (
                    <div
                      key={tag.tagId}
                      className="p-3.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] flex flex-col justify-between gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-mono text-[0.8125rem] font-semibold text-[var(--ink)] truncate">
                            {tag.tagId}
                          </p>
                          <p className="text-[0.75rem] text-[var(--ink-muted)]">
                            {tag.platform}
                          </p>
                        </div>
                        <span className="font-mono text-[0.75rem] text-[var(--ink-muted)] tabular-nums shrink-0">
                          {tag.fireCount}×
                        </span>
                      </div>

                      <div>
                        <span
                          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-[2px] border font-mono text-[0.6875rem] font-semibold ${badge.toneClass}`}
                        >
                          <span aria-hidden="true">[{badge.symbol}]</span>
                          <span>{badge.label}</span>
                        </span>
                        <p className="mt-2 text-[0.8125rem] leading-snug text-[var(--ink-secondary)]">
                          {tag.summary}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* window.dataLayer Stream + Payload Inspector */}
            <div className="pt-5 border-t border-[var(--border)] grid grid-cols-1 md:grid-cols-12 gap-4 min-w-0">
              <div className="md:col-span-5 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                    window.dataLayer
                  </p>
                  <span className="font-mono text-[0.75rem] text-[var(--ink-muted)] tabular-nums">
                    {events.length} {isVi ? 'mục' : 'pushes'}
                  </span>
                </div>

                <div
                  role="listbox"
                  aria-label={isVi ? 'Danh sách sự kiện dataLayer' : 'dataLayer event stream'}
                  className="max-h-[280px] overflow-y-auto rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] divide-y divide-[var(--border)]"
                >
                  {events.map((entry, idx) => {
                    const isSelected = selectedEntry?.id === entry.id;
                    const rowTone = getEventRowTone(entry.status, isVi);
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => setSelectedEventId(entry.id)}
                        className={`w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                          isSelected
                            ? 'bg-[var(--surface-hover)] border-l-2 border-l-[var(--accent)]'
                            : 'bg-transparent hover:bg-[var(--surface)]'
                        }`}
                      >
                        <span className="min-w-0 flex items-center gap-2">
                          <span className="font-mono text-[0.75rem] text-[var(--ink-muted)] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className="font-mono text-[0.8125rem] font-semibold text-[var(--ink)] truncate">
                            {entry.event}
                          </span>
                        </span>
                        <span
                          className={`font-mono text-[0.6875rem] font-semibold shrink-0 ${rowTone.toneClass}`}
                        >
                          {rowTone.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-7 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <p className="text-[length:var(--text-sm)] font-mono uppercase tracking-[0.05em] text-[var(--ink-muted)]">
                    {isVi ? 'Payload JSON đã chọn' : 'Selected Payload JSON'}
                  </p>
                  {selectedEntry && (
                    <span className="font-mono text-[0.75rem] text-[var(--ink-muted)] tabular-nums">
                      {selectedEntry.timestampLabel}
                    </span>
                  )}
                </div>

                <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg)] overflow-hidden">
                  {selectedEntry?.note && (
                    <div
                      className={`px-3 py-2 border-b border-[var(--border)] text-[0.8125rem] ${
                        selectedEntry.status === 'blocked'
                          ? 'text-[var(--error)]'
                          : selectedEntry.status === 'warning'
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--success)]'
                      }`}
                    >
                      {isVi ? selectedEntry.note.vi : selectedEntry.note.en}
                    </div>
                  )}

                  <pre className="p-3.5 max-h-[250px] overflow-auto font-mono text-[0.75rem] leading-[1.6] text-[var(--ink-secondary)]">
                    {jsonLines.map((line, lineIdx) => {
                      const isHighlighted = selectedEntry?.highlightKeys.some((key) =>
                        line.includes(`"${key}"`)
                      );
                      const highlightClass = isHighlighted
                        ? selectedEntry?.status === 'blocked'
                          ? 'text-[var(--error)] font-semibold'
                          : selectedEntry?.status === 'warning'
                            ? 'text-[var(--accent-text)] font-semibold'
                            : 'text-[var(--success)] font-semibold'
                        : '';
                      return (
                        <code
                          key={`${selectedEntry?.id ?? 'none'}-${lineIdx}`}
                          className={`block ${highlightClass}`}
                        >
                          {line}
                        </code>
                      );
                    })}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
