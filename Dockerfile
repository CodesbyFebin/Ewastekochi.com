# Node 22 is required: Astro 7 and the Node adapter both declare >=22.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/package.json ./package.json
COPY --from=build /app/content ./content
RUN mkdir -p /app/data
EXPOSE 4321
CMD ["node", "./dist/server/entry.mjs"]
