/**
 * Motion tokens + reduced-motion guard for header transitions.
 *
 * Mirrors eslin-web: entrances rise (`y`) and fade in, exits fade fast.
 * Every transition goes through these helpers so
 * `prefers-reduced-motion` is honored everywhere.
 */
import { cubicOut } from "svelte/easing";

export const MOTION_DURATION = {
  fast: 180,
  base: 280,
  slow: 420,
} as const;

export const MOTION_STAGGER = 45;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface RiseOptions {
  y?: number;
  delay?: number;
  duration?: number;
}

/** Params for `fly`: rise-and-fade entrance. */
export function rise(options: RiseOptions = {}) {
  if (prefersReducedMotion()) return { duration: 0 };
  return {
    y: options.y ?? 12,
    delay: options.delay ?? 0,
    duration: options.duration ?? MOTION_DURATION.base,
    easing: cubicOut,
  };
}

interface FadeOptions {
  delay?: number;
  duration?: number;
}

/** Params for `fade`: exits and subtle entrances. */
export function fadeOnly(options: FadeOptions = {}) {
  if (prefersReducedMotion()) return { duration: 0 };
  return {
    delay: options.delay ?? 0,
    duration: options.duration ?? MOTION_DURATION.fast,
    easing: cubicOut,
  };
}

/** Stagger delay for the i-th item in a choreographed list. */
export function stagger(index: number, step = MOTION_STAGGER): number {
  return index * step;
}
