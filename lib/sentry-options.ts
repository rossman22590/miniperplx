/**
 * Sentry settings shared by the browser, Node and edge runtimes.
 * This repo is public, so the DSN comes only from the environment: Sentry stays off unless
 * NEXT_PUBLIC_SENTRY_DSN (or SENTRY_DSN on the server) is set, and clones/forks report nowhere.
 */
import type { init } from '@sentry/nextjs';

type SentryOptions = NonNullable<Parameters<typeof init>[0]>;

export const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN || process.env.SENTRY_DSN;

/**
 * Keep user content out of Sentry. SDK v11 collects all of these by default; this app handles chat
 * prompts, search queries and model output, so only errors, stack traces, logs and request metadata
 * (headers, minus cookies) are sent.
 */
const dataCollection: SentryOptions['dataCollection'] = {
  userInfo: false,
  cookies: false,
  httpBodies: [],
  urlQueryParams: false,
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
};

export const sentryBaseOptions = {
  dsn: SENTRY_DSN,
  enabled: Boolean(SENTRY_DSN),
  environment:
    process.env.NEXT_PUBLIC_SENTRY_ENVIRONMENT ||
    process.env.SENTRY_ENVIRONMENT ||
    process.env.NEXT_PUBLIC_VERCEL_ENV ||
    process.env.VERCEL_ENV ||
    process.env.NODE_ENV,
  // Keep every error and every performance trace in all environments.
  sampleRate: 1,
  tracesSampleRate: 1,
  dataCollection,
} satisfies SentryOptions;
