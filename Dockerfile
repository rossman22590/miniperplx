# syntax=docker/dockerfile:1
# Base image: Using Node.js 22 with Alpine Linux for a minimal footprint
FROM node:22-alpine AS base

# Stage 1: Dependencies
# This stage is responsible for installing all npm dependencies
FROM base AS deps
# Installing libc6-compat for Alpine Linux compatibility with certain Node.js packages
# Required for some npm packages that have native dependencies
RUN apk add --no-cache libc6-compat

WORKDIR /app

# Copy package files and install dependencies using pnpm
# pnpm is used for faster and more efficient package management
COPY package.json pnpm-lock.yaml* ./
RUN corepack enable pnpm && pnpm install --frozen-lockfile

# Stage 2: Building the application
# This stage builds the Next.js application
FROM base AS builder
WORKDIR /app
# Copy node_modules from deps stage
COPY --from=deps /app/node_modules ./node_modules
# Copy all source files
COPY . .
# Copy environment variables for build configuration
COPY .env .env
# Produce the standalone server output consumed by the runtime stage.
ENV NEXT_OUTPUT=standalone
# Sentry DSN. Not secret: it ships in the browser bundle, and NEXT_PUBLIC_ values are fixed at build time.
# Optional - when unset, a value from the copied .env still applies, and with neither Sentry stays off.
ARG NEXT_PUBLIC_SENTRY_DSN
# Build the Next.js application.
# Optional Sentry org token for source map upload, passed as a build secret so it never lands in a layer:
#   docker build --secret id=sentry_auth_token,env=SENTRY_AUTH_TOKEN --build-arg NEXT_PUBLIC_SENTRY_DSN=... .
RUN --mount=type=secret,id=sentry_auth_token,required=false \
  if [ -n "$NEXT_PUBLIC_SENTRY_DSN" ]; then export NEXT_PUBLIC_SENTRY_DSN; else unset NEXT_PUBLIC_SENTRY_DSN; fi; \
  if [ -s /run/secrets/sentry_auth_token ]; then export SENTRY_AUTH_TOKEN="$(cat /run/secrets/sentry_auth_token)"; fi; \
  npm run build

# Stage 3: Production runtime
# Final stage that runs the application
FROM base AS runner
LABEL org.opencontainers.image.name="scira.app"
WORKDIR /app

# Set production environment
ENV NODE_ENV=production

# Create a non-root user for security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# Copy only the necessary files for running the application
# Static files for serving
COPY --from=builder /app/public ./public

# Copy the standalone build output and static files
# Using Next.js output tracing to minimize the final image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Switch to non-root user for security
USER nextjs

# Expose the port the app runs on
EXPOSE 3000

# Configure the server
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Start the Next.js application
CMD ["node", "server.js"]
