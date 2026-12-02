/** Sentry for the edge runtime (proxy, edge routes). Loaded from instrumentation.ts. */
import * as Sentry from '@sentry/nextjs';
import { sentryBaseOptions } from '@/lib/sentry-options';

Sentry.init({
  ...sentryBaseOptions,
  integrations: [Sentry.consoleLoggingIntegration()],
});
