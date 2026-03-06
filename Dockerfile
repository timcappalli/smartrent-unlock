FROM node:20-alpine AS build

WORKDIR /usr/src/app

COPY package*.json ./

RUN npm ci --omit=dev

COPY . .

FROM node:20-alpine

ENV NODE_ENV production

USER node

WORKDIR /usr/src/app

COPY --chown=node:node --from=build /usr/src/app/node_modules ./node_modules
COPY --chown=node:node index.js SmartRentClient.js package.json ./

EXPOSE 3000

CMD ["npm", "start"]

LABEL org.opencontainers.image.source=https://github.com/timcappalli/smartrent-unlock