FROM node:24-bookworm-slim AS base
RUN npm install --global pnpm@10.28.0
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS web
COPY packages/contracts/ packages/contracts/
RUN pnpm --dir packages/contracts install --frozen-lockfile && pnpm --dir packages/contracts build
COPY apps/web/ apps/web/
WORKDIR /app/apps/web
ARG API_DEV_ORIGIN=http://api.railway.internal:4000
ARG NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY=0
ENV API_DEV_ORIGIN=$API_DEV_ORIGIN
ENV NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY=$NEXT_PUBLIC_FEATURE_GROUP_DISCOVERY
RUN pnpm install --frozen-lockfile && pnpm build
ENV NODE_ENV=production
CMD ["sh", "-c", "node node_modules/next/dist/bin/next start --hostname 0.0.0.0 --port ${PORT:-3000}"]
