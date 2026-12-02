/**
 * Sentry for the browser. Next loads this file before the app hydrates.
 * Records a replay of every session and forwards console calls as Sentry logs. Replays keep layout and
 * clicks but mask all text, inputs and media: the page content here is people's chats, search queries
 * and uploads, and inputs can hold API keys.
 */
import * as Sentry from '@sentry/nextjs';
import { sentryBaseOptions } from '@/lib/sentry-options';

Sentry.init({
  ...sentryBaseOptions,
  replaysSessionSampleRate: 1,
  replaysOnErrorSampleRate: 1,
  integrations: [
    Sentry.replayIntegration({
      maskAllText: true,
      maskAllInputs: true,
      blockAllMedia: true,
    }),
    Sentry.consoleLoggingIntegration(),
  ],
});

// Instruments App Router navigations for tracing.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
