'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SPRING_SNAPPY } from '@/lib/motion';

interface TooltipGroupContextValue {
  activeId: string | null;
  delayDuration: number;
  isWarm: () => boolean;
  openTooltip: (id: string) => void;
  closeTooltip: (id: string) => void;
}

const TooltipGroupContext = createContext<TooltipGroupContextValue>({
  activeId: null,
  delayDuration: 320,
  isWarm: () => false,
  openTooltip: () => {},
  closeTooltip: () => {},
});

interface TooltipProviderProps {
  children: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
}

/**
 * Shared warm-window context so hovering the first tooltip waits `delayDuration`
 * while moving directly to an adjacent tooltip opens immediately (`0ms`) with
 * only one tooltip active at a time.
 */
export function TooltipProvider({
  children,
  delayDuration = 320,
  skipDelayDuration = 450,
}: TooltipProviderProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const warmRef = useRef(false);
  const coolTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCoolTimer = useCallback(() => {
    if (coolTimerRef.current) {
      clearTimeout(coolTimerRef.current);
      coolTimerRef.current = null;
    }
  }, []);

  const openTooltip = useCallback(
    (id: string) => {
      clearCoolTimer();
      warmRef.current = true;
      setActiveId(id);
    },
    [clearCoolTimer]
  );

  const closeTooltip = useCallback(
    (id: string) => {
      setActiveId((current) => {
        if (current !== id) return current;
        clearCoolTimer();
        coolTimerRef.current = setTimeout(() => {
          warmRef.current = false;
        }, skipDelayDuration);
        return null;
      });
    },
    [clearCoolTimer, skipDelayDuration]
  );

  useEffect(() => clearCoolTimer, [clearCoolTimer]);

  const isWarm = useCallback(() => warmRef.current, []);

  return (
    <TooltipGroupContext.Provider
      value={{ activeId, delayDuration, isWarm, openTooltip, closeTooltip }}
    >
      {children}
    </TooltipGroupContext.Provider>
  );
}

interface TooltipProps {
  content: string;
  side?: 'top' | 'bottom' | 'left';
  align?: 'center' | 'end';
  children: React.ReactElement<React.HTMLAttributes<HTMLElement>>;
}

function getPositionClasses(
  side: NonNullable<TooltipProps['side']>,
  align: NonNullable<TooltipProps['align']>
): string {
  if (side === 'left') return 'right-full top-1/2 -translate-y-1/2 mr-2.5';
  const vertical = side === 'top' ? 'bottom-full mb-2' : 'top-full mt-2';
  const horizontal = align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2';
  return `${vertical} ${horizontal}`;
}

const INITIAL_OFFSET: Record<NonNullable<TooltipProps['side']>, { x: number; y: number }> = {
  top: { x: 0, y: 4 },
  bottom: { x: 0, y: -4 },
  left: { x: 4, y: 0 },
};

export function Tooltip({
  content,
  side = 'bottom',
  align = 'center',
  children,
}: TooltipProps) {
  const { activeId, delayDuration, isWarm, openTooltip, closeTooltip } =
    useContext(TooltipGroupContext);
  const openTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tooltipId = useId();
  const open = activeId === tooltipId;

  const clearOpenTimer = useCallback(() => {
    if (openTimerRef.current) {
      clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const show = useCallback(
    (immediate = false) => {
      clearOpenTimer();
      if (immediate || isWarm()) {
        openTooltip(tooltipId);
        return;
      }
      openTimerRef.current = setTimeout(() => {
        openTooltip(tooltipId);
      }, delayDuration);
    },
    [clearOpenTimer, delayDuration, isWarm, openTooltip, tooltipId]
  );

  const hide = useCallback(() => {
    clearOpenTimer();
    closeTooltip(tooltipId);
  }, [clearOpenTimer, closeTooltip, tooltipId]);

  useEffect(() => clearOpenTimer, [clearOpenTimer]);

  const childProps = children.props;
  const trigger = React.cloneElement(children, {
    'aria-describedby': open ? tooltipId : childProps['aria-describedby'],
    onMouseEnter: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseEnter?.(e);
      show(false);
    },
    onMouseLeave: (e: React.MouseEvent<HTMLElement>) => {
      childProps.onMouseLeave?.(e);
      hide();
    },
    onFocus: (e: React.FocusEvent<HTMLElement>) => {
      childProps.onFocus?.(e);
      show(true);
    },
    onBlur: (e: React.FocusEvent<HTMLElement>) => {
      childProps.onBlur?.(e);
      hide();
    },
    onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
      childProps.onKeyDown?.(e);
      if (e.key === 'Escape') hide();
    },
  });

  const offset = INITIAL_OFFSET[side];

  return (
    <span className="relative inline-flex">
      {trigger}
      <AnimatePresence>
        {open && (
          <motion.span
            id={tooltipId}
            role="tooltip"
            initial={{ opacity: 0, scale: 0.97, x: offset.x, y: offset.y }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.08 } }}
            transition={SPRING_SNAPPY}
            className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-[calc(var(--radius-control)-2px)] px-2.5 py-1 text-xs bg-[var(--ink)] text-[var(--bg)] shadow-sm ${getPositionClasses(side, align)}`}
          >
            {content}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
