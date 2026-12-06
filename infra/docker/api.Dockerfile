FROM node:24-bookworm-slim
RUN npm install --global pnpm@10.28.0
WORKDIR /app
COPY packages/contracts/ packages/contracts/
COPY apps/api/ apps/api/
COPY infra/docker/start-api.mjs apps/api/start-api.mjs
RUN pnpm --dir packages/contracts install --frozen-lockfile && pnpm --dir packages/contracts build
RUN pnpm --dir apps/api install --frozen-lockfile && pnpm --dir apps/api build
WORKDIR /app/apps/api
ENV NODE_ENV=production
CMD ["node", "start-api.mjs"]
