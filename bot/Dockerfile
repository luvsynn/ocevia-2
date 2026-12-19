FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY bot ./bot
CMD ["node","--import","tsx","bot/index.ts"]
