FROM node:22-alpine AS base
RUN apk add --no-cache openssl libc6-compat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@12.9.1 --activate
WORKDIR /app

FROM base AS deps
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/backend/package.json ./apps/backend/package.json
COPY apps/packages ./apps/packages
RUN pnpm install --frozen-lockfile --ignore-scripts --filter @payroll/api...

FROM deps AS builder
COPY tsconfig.base.json ./
COPY apps/backend/tsconfig.json ./apps/backend/tsconfig.json
COPY apps/backend/src ./apps/backend/src
COPY apps/backend/prisma ./apps/backend/prisma
RUN pnpm --filter @payroll/api db:generate && pnpm --filter @payroll/api build

FROM base AS runner
ENV NODE_ENV=production
WORKDIR /app

RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 appuser

COPY --from=deps --chown=appuser:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=appuser:nodejs /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=builder --chown=appuser:nodejs /app/apps/backend/dist ./apps/backend/dist
COPY --from=builder --chown=appuser:nodejs /app/apps/backend/prisma ./apps/backend/prisma
COPY --from=builder --chown=appuser:nodejs /app/apps/backend/package.json ./apps/backend/package.json
COPY --from=builder --chown=appuser:nodejs /app/package.json ./package.json

USER appuser
EXPOSE 4000

CMD ["sh", "-c", "if [ -f apps/backend/dist/server.js ]; then exec node apps/backend/dist/server.js; elif [ -f apps/backend/dist/index.js ]; then exec node apps/backend/dist/index.js; else echo 'Backend entrypoint not found yet; waiting for server entry...'; exec node -e 'setInterval(() => {}, 60000);'; fi"]
