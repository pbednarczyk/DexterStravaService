FROM mcr.microsoft.com/playwright:v1.62.0-noble AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM mcr.microsoft.com/playwright:v1.62.0-noble AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM mcr.microsoft.com/playwright:v1.62.0-noble AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
COPY package*.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY --from=build /app/dist ./dist
COPY config/config.example.yaml ./config/config.example.yaml
RUN mkdir -p /app/data/browser-profile /app/data/screenshots /app/logs && chown -R pwuser:pwuser /app
USER pwuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 CMD curl -fsS http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/server.js"]
