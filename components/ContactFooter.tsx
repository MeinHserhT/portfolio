'use client';

import React, { useEffect, useRef, useState } from 'react';
import { CONTACT_DETAILS } from '@/lib/portfolio-data';
import { useLanguage } from './LanguageProvider';
import SectionHeader from './SectionHeader';

type CopyState = 'idle' | 'copied' | 'error';
type FormStatus = 'idle' | 'submitting' | 'sent' | 'error';

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const linkClass =
  'inline-flex items-center gap-1.5 min-h-[44px] text-[length:var(--text-sm)] text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] transition-[color,text-decoration-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

const inputBaseClass =
  'w-full min-h-[44px] px-3.5 py-2.5 text-[length:var(--text-body)] text-[var(--ink)] bg-[var(--bg)] border rounded-[var(--radius-control)] placeholder:text-[var(--ink-muted)] transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]';

async function copyTextWithFallback(value: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand when clipboard permissions are restricted
    }
  }

  if (typeof document === 'undefined') return false;

  const helper = document.createElement('textarea');
  helper.value = value;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(helper);
  }
}

export default function ContactFooter() {
  const { copy } = useLanguage();
  const { contactSection, hero } = copy;
  const { form } = contactSection;

  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [formStatus, setFormStatus] = useState<FormStatus>('idle');
  const [draftHref, setDraftHref] = useState('');
  const [shakeCount, setShakeCount] = useState(0);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const copyTimerRef = useRef<number | null>(null);
  const submitTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    const copied = await copyTextWithFallback(CONTACT_DETAILS.email);
    setCopyState(copied ? 'copied' : 'error');
    copyTimerRef.current = window.setTimeout(() => setCopyState('idle'), 2400);
  };

  const validateForm = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName) {
      nextErrors.name = form.validation.nameRequired;
    }

    if (!trimmedEmail) {
      nextErrors.email = form.validation.emailRequired;
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      nextErrors.email = form.validation.emailInvalid;
    }

    if (!trimmedMessage) {
      nextErrors.message = form.validation.messageRequired;
    } else if (trimmedMessage.length < 10) {
      nextErrors.message = form.validation.messageTooShort;
    }

    return nextErrors;
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateForm();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setShakeCount((count) => count + 1);

      if (nextErrors.name) {
        nameRef.current?.focus();
      } else if (nextErrors.email) {
        emailRef.current?.focus();
      } else if (nextErrors.message) {
        messageRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setFormStatus('submitting');

    const subject = encodeURIComponent(`Portfolio inquiry from ${name.trim()}`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`
    );
    const mailtoUrl = `mailto:${CONTACT_DETAILS.email}?subject=${subject}&body=${body}`;
    setDraftHref(mailtoUrl);

    if (submitTimerRef.current) window.clearTimeout(submitTimerRef.current);
    submitTimerRef.current = window.setTimeout(() => {
      try {
        const anchor = document.createElement('a');
        anchor.href = mailtoUrl;
        anchor.style.display = 'none';
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        setFormStatus('sent');
      } catch {
        setFormStatus('error');
      }
    }, 200);
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setErrors({});
    setDraftHref('');
    setFormStatus('idle');
    requestAnimationFrame(() => nameRef.current?.focus());
  };

  const copyLabel =
    copyState === 'copied'
      ? contactSection.copyCopied
      : copyState === 'error'
        ? contactSection.copyError
        : contactSection.copyIdle;

  return (
    <footer
      id="contact"
      aria-labelledby="contact-heading"
      className="border-t border-[var(--border)] bg-[var(--bg)]"
    >
      <div className="max-w-[1160px] mx-auto px-4 sm:px-8 pt-16 sm:pt-24 pb-8">
        <div className="pb-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5 min-w-0">
            <SectionHeader
              id="contact-heading"
              stacked
              className="mb-8 sm:mb-8"
              title={contactSection.title}
              description={contactSection.description}
            />

            <div className="flex flex-wrap items-center gap-3">
              <a href={CONTACT_DETAILS.emailHref} className={linkClass}>
                {CONTACT_DETAILS.email}
              </a>

              <button
                type="button"
                onClick={handleCopyEmail}
                aria-live="polite"
                className={`min-h-[44px] px-4 py-2 inline-flex items-center gap-2 rounded-[var(--radius-control)] border text-[length:var(--text-sm)] font-medium transition-[color,background-color,border-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                  copyState === 'copied'
                    ? 'border-[var(--success)] bg-[var(--surface)] text-[var(--success)]'
                    : copyState === 'error'
                      ? 'border-[var(--error)] bg-[var(--surface)] text-[var(--error)]'
                      : 'border-[var(--border-strong)] bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-hover)] hover:border-[var(--accent-text)] active:bg-[var(--surface-subtle)]'
                }`}
              >
                {copyState === 'copied' ? (
                  <svg
                    viewBox="0 0 16 16"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    <path d="M3 8.5l3.2 3.2L13 4.8" />
                  </svg>
                ) : (
                  <svg
                    viewBox="0 0 16 16"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <rect x="5" y="5" width="8" height="8" rx="1" />
                    <path d="M3 11V3.5A.5.5 0 0 1 3.5 3H11" />
                  </svg>
                )}
                <span>{copyLabel}</span>
              </button>
            </div>

            {copyState === 'error' && (
              <p role="alert" className="mt-2 text-[length:var(--text-sm)] text-[var(--error)]">
                {contactSection.copyErrorTooltip}
              </p>
            )}

            <dl className="mt-8 divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  {contactSection.labels.github}
                </dt>
                <dd className="m-0">
                  <a
                    href={CONTACT_DETAILS.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <span>{CONTACT_DETAILS.githubDisplay}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                  </a>
                </dd>
              </div>

              <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  {contactSection.labels.linkedin}
                </dt>
                <dd className="m-0">
                  <a
                    href={CONTACT_DETAILS.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    <span>{CONTACT_DETAILS.linkedinDisplay}</span>
                    <svg
                      viewBox="0 0 16 16"
                      width="14"
                      height="14"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path d="M5 11L11 5M6 5h5v5" />
                    </svg>
                  </a>
                </dd>
              </div>

              <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <dt className="text-[length:var(--text-sm)] text-[var(--ink-muted)]">
                  {contactSection.labels.phone}
                </dt>
                <dd className="m-0">
                  <a href={CONTACT_DETAILS.phoneHref} className={`${linkClass} tabular-nums`}>
                    {CONTACT_DETAILS.phoneDisplay}
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7 min-w-0 bg-[var(--surface)] border border-[var(--border)] rounded-[var(--radius-card)] p-6 sm:p-8">
            {formStatus === 'sent' || formStatus === 'error' ? (
              <div
                role={formStatus === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className="space-y-5 py-2"
              >
                <div
                  className={`flex items-center gap-2.5 ${
                    formStatus === 'error' ? 'text-[var(--error)]' : 'text-[var(--success)]'
                  }`}
                >
                  <svg
                    viewBox="0 0 20 20"
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    aria-hidden="true"
                  >
                    {formStatus === 'error' ? (
                      <>
                        <circle cx="10" cy="10" r="8" />
                        <path d="M10 6.5v4.5M10 13.75h.01" />
                      </>
                    ) : (
                      <>
                        <circle cx="10" cy="10" r="8" />
                        <path d="M6.5 10.5l2.3 2.3 4.7-5.1" />
                      </>
                    )}
                  </svg>
                  <h3 className="font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)]">
                    {formStatus === 'error' ? form.status.errorTitle : form.status.successTitle}
                  </h3>
                </div>

                <p className="text-[length:var(--text-body)] text-[var(--ink-secondary)] leading-relaxed max-w-[58ch]">
                  {formStatus === 'error' ? form.status.errorMessage : form.status.successMessage}
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-4">
                  <a
                    href={draftHref || CONTACT_DETAILS.emailHref}
                    className="min-h-[44px] px-5 py-2.5 inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-[length:var(--text-body)] font-semibold transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {form.directFallbackLabel}
                  </a>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="min-h-[44px] px-4 py-2 text-[length:var(--text-sm)] font-medium text-[var(--ink)] underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)] transition-[color,text-decoration-color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
                  >
                    {form.resetLabel}
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="font-display font-semibold text-[length:var(--text-body)] text-[var(--ink)] mb-6">
                  {form.heading}
                </h3>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="block text-[length:var(--text-sm)] font-medium text-[var(--ink)] mb-2"
                      >
                        {form.nameLabel}
                      </label>
                      <input
                        ref={nameRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        value={name}
                        placeholder={form.namePlaceholder}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'contact-name-error' : undefined}
                        onChange={(event) => {
                          setName(event.target.value);
                          if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                        }}
                        className={`${inputBaseClass} ${
                          errors.name
                            ? 'border-[var(--error)] focus:border-[var(--error)]'
                            : 'border-[var(--border-strong)] focus:border-[var(--accent-text)]'
                        }`}
                      />
                      {errors.name && (
                        <p
                          id="contact-name-error"
                          role="alert"
                          className="mt-1.5 text-[length:var(--text-sm)] text-[var(--error)]"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-email"
                        className="block text-[length:var(--text-sm)] font-medium text-[var(--ink)] mb-2"
                      >
                        {form.emailLabel}
                      </label>
                      <input
                        ref={emailRef}
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        value={email}
                        placeholder={form.emailPlaceholder}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'contact-email-error' : undefined}
                        onChange={(event) => {
                          setEmail(event.target.value);
                          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                        }}
                        className={`${inputBaseClass} ${
                          errors.email
                            ? 'border-[var(--error)] focus:border-[var(--error)]'
                            : 'border-[var(--border-strong)] focus:border-[var(--accent-text)]'
                        }`}
                      />
                      {errors.email && (
                        <p
                          id="contact-email-error"
                          role="alert"
                          className="mt-1.5 text-[length:var(--text-sm)] text-[var(--error)]"
                        >
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-[length:var(--text-sm)] font-medium text-[var(--ink)] mb-2"
                    >
                      {form.messageLabel}
                    </label>
                    <textarea
                      ref={messageRef}
                      id="contact-message"
                      name="message"
                      rows={5}
                      required
                      value={message}
                      placeholder={form.messagePlaceholder}
                      aria-invalid={Boolean(errors.message)}
                      aria-describedby={errors.message ? 'contact-message-error' : undefined}
                      onChange={(event) => {
                        setMessage(event.target.value);
                        if (errors.message) {
                          setErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      className={`${inputBaseClass} resize-y ${
                        errors.message
                          ? 'border-[var(--error)] focus:border-[var(--error)]'
                          : 'border-[var(--border-strong)] focus:border-[var(--accent-text)]'
                      }`}
                    />
                    {errors.message && (
                      <p
                        id="contact-message-error"
                        role="alert"
                        className="mt-1.5 text-[length:var(--text-sm)] text-[var(--error)]"
                      >
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-1">
                    <button
                      key={shakeCount}
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      aria-busy={formStatus === 'submitting'}
                      className={`min-h-[44px] px-6 py-2.5 inline-flex items-center justify-center rounded-[var(--radius-control)] bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-fg)] text-[length:var(--text-body)] font-semibold transition-[background-color,transform,opacity] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)] ${
                        shakeCount > 0 && Object.keys(errors).length > 0 ? 'animate-shake' : ''
                      }`}
                    >
                      {formStatus === 'submitting' ? form.submittingLabel : form.submitLabel}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[length:var(--text-sm)] text-[var(--ink-muted)] tabular-nums">
            © {new Date().getFullYear()} {hero.name} · {CONTACT_DETAILS.location}
          </p>

          <a
            href="#top"
            className="min-h-[44px] inline-flex items-center gap-1.5 text-[length:var(--text-sm)] text-[var(--ink-secondary)] hover:text-[var(--accent-text)] transition-[color] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-text)]"
          >
            <span>{copy.backToTopLabel}</span>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M8 12.5V3.5M4.5 7L8 3.5 11.5 7" />
            </svg>
          </a>
        </div>
      </div>
    </footer>
  );
}
