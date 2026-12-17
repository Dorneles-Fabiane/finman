
FROM node:22-slim AS base

# Ativa o Corepack para disponibilizar o pnpm
RUN corepack enable pnpm && corepack prepare pnpm@12.23.0 --activate

WORKDIR /app

# Dependências
FROM base AS deps

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

RUN pnpm install --frozen-lockfile

# Build
FROM deps AS build

COPY . .

RUN pnpm build

RUN pnpm prune --prod

# Produção
FROM base AS runner

ENV NODE_ENV=production

WORKDIR /app

COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["node", "dist/main.js"]