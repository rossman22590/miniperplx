/** Sentry for the Node server runtime. Loaded once per server process from instrumentation.ts. */
import * as Sentry from '@sentry/nextjs';
import { sentryBaseOptions } from '@/lib/sentry-options';

Sentry.init({
  ...sentryBaseOptions,
  // Forward console calls as Sentry logs.
  integrations: [Sentry.consoleLoggingIntegration()],
});
