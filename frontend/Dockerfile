# Placeholder Dockerfile for the React + TypeScript + Vite frontend.
# No application code exists yet (see frontend/README.md); this keeps
# `docker compose up` runnable end-to-end while the real app is built.
FROM node:20-alpine

WORKDIR /app

# package.json will be added once the Vite app is scaffolded.
COPY package*.json ./
RUN if [ -f package.json ]; then npm install; fi

COPY . .

CMD ["sh", "-c", "echo 'AccessAble frontend placeholder — no application yet' && sleep infinity"]
