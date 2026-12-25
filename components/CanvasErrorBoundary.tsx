'use client';

import React from 'react';

interface CanvasErrorBoundaryState {
  hasError: boolean;
}

/**
 * Isolates decorative canvas/lazy chunks so a transient ChunkLoadError or
 * WebGL/2D context failure degrades cleanly instead of crashing page content.
 */
export default class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  CanvasErrorBoundaryState
> {
  state: CanvasErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): CanvasErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Intentionally silent: decorative background canvases are progressive enhancements.
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}
