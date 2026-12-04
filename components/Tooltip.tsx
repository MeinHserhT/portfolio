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

// Warm-window context: moving directly between adjacent tooltips opens immediately.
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

const CLOSED_OFFSET_CLASS: Record<NonNullable<TooltipProps['side']>, string> = {
  top: 'translate-y-1',
  bottom: '-translate-y-1',
  left: 'translate-x-1',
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
      if (e.currentTarget.matches(':focus-visible')) show(true);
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

  return (
    <span className="relative inline-flex">
      {trigger}
      <span
        className={`pointer-events-none hidden sm:block absolute z-50 ${getPositionClasses(side, align)}`}
      >
        <span
          id={tooltipId}
          role="tooltip"
          aria-hidden={!open}
          className={`block whitespace-nowrap rounded-[var(--radius-control)] px-2.5 py-1 text-[length:var(--text-sm)] leading-snug bg-[var(--ink)] text-[var(--bg)] shadow-sm transition-[opacity,transform,visibility] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            open
              ? 'visible opacity-100 scale-100 translate-x-0 translate-y-0'
              : `invisible opacity-0 scale-[0.97] ${CLOSED_OFFSET_CLASS[side]}`
          }`}
        >
          {content}
        </span>
      </span>
    </span>
  );
}
