FROM node:22-alpine

WORKDIR /app

COPY package.json ./
COPY server.js index.html admin.html ./
COPY css ./css
COPY js ./js
COPY assets ./assets
COPY db/database.js db/seed.js ./db/
COPY foodfeed-app ./foodfeed-app

RUN mkdir -p /app/uploads/images /app/uploads/videos /app/uploads/avatars /app/uploads/letters /app/uploads/theses /app/uploads/dissertations

ENV PORT=3000
EXPOSE 3000

CMD ["node", "server.js"]
