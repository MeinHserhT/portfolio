import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[var(--bg)] text-[var(--ink)] flex items-center justify-center px-4 sm:px-8">
      <div className="max-w-[560px] w-full rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 sm:p-10">
        <p className="font-mono text-[length:var(--text-sm)] text-[var(--accent-text)] font-semibold">
          404 · NOT FOUND
        </p>
        <h1 className="mt-3 font-display font-bold tracking-[-0.025em] leading-[1.1] text-[length:var(--text-heading)] text-[var(--ink)]">
          Page not found / Không tìm thấy trang
        </h1>
        <p className="mt-4 text-[length:var(--text-body)] leading-[1.6] text-[var(--ink-secondary)]">
          The page you requested does not exist or has moved. Return to the portfolio in English
          or Vietnamese.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] font-medium text-[length:var(--text-body)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
            Back to Portfolio (EN)
          </Link>
          <Link
            href="/vi"
            className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-[var(--radius-control)] border border-[var(--border-strong)] bg-[var(--bg)] text-[var(--ink)] font-medium text-[length:var(--text-body)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
            Trang chủ (VI)
          </Link>
        </div>
      </div>
    </main>
  );
}
