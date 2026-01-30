# =============================================================================
# Creo Client - Next.js Production Dockerfile
# Multi-stage build with cross-compilation for ARM64 deployment
# =============================================================================

# -----------------------------------------------------------------------------
# Stage 1: Dependencies (runs on native x86 for speed)
# -----------------------------------------------------------------------------
FROM --platform=$BUILDPLATFORM node:20-alpine AS deps

# Build arguments for cross-compilation
ARG BUILDPLATFORM
ARG TARGETPLATFORM

WORKDIR /app

# Copy package files first for layer caching
COPY package.json package-lock.json* ./

# Install dependencies with clean cache
RUN npm ci --legacy-peer-deps && npm cache clean --force

# -----------------------------------------------------------------------------
# Stage 2: Builder (runs on native x86 for speed)
# -----------------------------------------------------------------------------
FROM --platform=$BUILDPLATFORM node:20-alpine AS builder

ARG BUILDPLATFORM
ARG TARGETPLATFORM

WORKDIR /app

# Build-time environment variables (NEXT_PUBLIC_ vars baked into bundle)
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_AWS_REGION
ARG NEXT_PUBLIC_COGNITO_USER_POOL_ID
ARG NEXT_PUBLIC_COGNITO_CLIENT_ID
ARG NEXT_PUBLIC_COGNITO_DOMAIN
ARG NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY
ARG NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY
ARG NEXT_PUBLIC_IMAGEKIT_URL
ARG NEXT_PUBLIC_UNSPLASH
ARG NEXT_PUBLIC_POSTER_API_KEY

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_AWS_REGION=$NEXT_PUBLIC_AWS_REGION
ENV NEXT_PUBLIC_COGNITO_USER_POOL_ID=$NEXT_PUBLIC_COGNITO_USER_POOL_ID
ENV NEXT_PUBLIC_COGNITO_CLIENT_ID=$NEXT_PUBLIC_COGNITO_CLIENT_ID
ENV NEXT_PUBLIC_COGNITO_DOMAIN=$NEXT_PUBLIC_COGNITO_DOMAIN
ENV NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=$NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY
ENV NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY=$NEXT_PUBLIC_IMAGEKIT_PRIVATE_KEY
ENV NEXT_PUBLIC_IMAGEKIT_URL=$NEXT_PUBLIC_IMAGEKIT_URL
ENV NEXT_PUBLIC_UNSPLASH=$NEXT_PUBLIC_UNSPLASH
ENV NEXT_PUBLIC_POSTER_API_KEY=$NEXT_PUBLIC_POSTER_API_KEY

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Build Next.js application (standalone output)
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# -----------------------------------------------------------------------------
# Stage 3: Runner (ARM64 for EC2)
# -----------------------------------------------------------------------------
FROM --platform=$TARGETPLATFORM node:20-alpine AS runner

ARG TARGETPLATFORM

WORKDIR /app

# Production environment
ENV NODE_ENV=production
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user for security
RUN addgroup --system --gid 1001 nodejs \
    && adduser --system --uid 1001 nextjs

# Copy only production assets from builder
# standalone: Contains server.js and minimal node_modules
# static: Pre-rendered assets
# public: Static files (images, fonts, etc.)
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Switch to non-root user
USER nextjs

# Expose port
EXPOSE 3000

# Health check endpoint
HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost:3000/ || exit 1

# Start Next.js server
CMD ["node", "server.js"]
