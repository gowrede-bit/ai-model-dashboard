/**
 * The server-rendered landing.
 *
 * Built by `vite build --ssr` and consumed by `scripts/prerender-pages.mjs`, which injects the
 * result into `dist/index.html` before the CSP hashes are computed. The client hydrates the same
 * tree in `main.tsx`, so the hero is in the first HTML response instead of waiting for the bundle.
 *
 * Only the landing is rendered here. The dashboard is a live instrument with no static fallback,
 * and the content pages already have their own prerenderers.
 */
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { LandingPage } from './components/LandingPage';

export function renderLanding(): string {
  return renderToString(
    <StrictMode>
      <LandingPage />
    </StrictMode>
  );
}