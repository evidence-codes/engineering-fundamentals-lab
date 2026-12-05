FROM node:22-alpine
RUN apk add --no-cache docker-cli
WORKDIR /app
COPY apps/runner/package.json ./package.json
RUN npm install
COPY apps/runner/src ./src
EXPOSE 4318
CMD ["npm", "run", "dev"]
