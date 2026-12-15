# React + TypeScript + Vite frontend, run with the Vite dev server for local development.
FROM node:20-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

CMD ["npm", "run", "dev"]
