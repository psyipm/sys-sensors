FROM node:alpine

RUN apk add --no-cache tini lm-sensors

WORKDIR /home/app

COPY . /home/app

RUN npm install

ENV PORT=8888

HEALTHCHECK --interval=10s --timeout=30s CMD wget --spider -q http://localhost:$PORT/healthcheck || exit 1

CMD ["tini", "npm", "start"]
