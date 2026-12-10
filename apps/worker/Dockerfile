FROM node:22-alpine AS base
RUN apk add --no-cache openssl libc6-compat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@12.9.1 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/worker ./apps/worker
COPY apps/packages ./apps/packages
RUN pnpm install --frozen-lockfile --ignore-scripts

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 workeruser

COPY --from=deps --chown=workeruser:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=workeruser:nodejs /app/apps/worker ./apps/worker
COPY --from=deps --chown=workeruser:nodejs /app/apps/packages ./apps/packages
COPY --from=deps --chown=workeruser:nodejs /app/package.json ./package.json

USER workeruser

CMD ["sh", "-c", "if [ -f apps/worker/dist/index.js ]; then exec node apps/worker/dist/index.js; elif [ -f apps/worker/src/index.ts ]; then exec ./node_modules/.bin/tsx apps/worker/src/index.ts; else echo 'Worker entry not found yet; waiting for worker job definitions...'; exec node -e 'setInterval(() => {}, 60000);'; fi"]
