"use client";

import { Component, type ReactNode } from "react";

/**
 * Wraps a decorative piece (canvas effects, cursor, scroll helpers). If it throws on some browser, only that piece
 * disappears (or shows `fallback`) instead of React unmounting the whole page and leaving a blank dark screen.
 */
export default class Safe extends Component<{ children: ReactNode; fallback?: ReactNode; name?: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error(`[Safe] ${this.props.name ?? "component"} failed:`, error);
    if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent("app:safe-error", { detail: `${this.props.name ?? "component"}: ${String((error as Error)?.message ?? error)}` }));
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? null) : this.props.children;
  }
}
