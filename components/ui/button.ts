import { cva, type VariantProps } from 'class-variance-authority';

/**
 * Single source of truth for every button and button-styled link on the site.
 * Icons inside inherit one size and stroke so they read as one set.
 */
export const buttonVariants = cva(
  'press inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-[var(--radius-control)] font-medium cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'sweep bg-[var(--accent)] text-[var(--accent-fg)]',
        secondary:
          'sweep [--sweep:var(--sweep-invert)] border border-[var(--border)] bg-[var(--surface)] text-[var(--ink)] hover:text-[var(--sweep-invert-fg)] hover:border-[var(--ink)]',
        link: 'text-[var(--ink)] underline decoration-[var(--border)] underline-offset-4 hover:text-[var(--accent-text)] hover:decoration-[var(--accent-text)]',
      },
      size: {
        sm: 'h-9 px-3.5 text-xs',
        md: 'h-11 px-5 text-sm',
        inline: 'h-11 px-0 text-sm',
        icon: 'size-9',
        iconLg: 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  }
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;
