# Placeholder Dockerfile for the FastAPI backend.
# No application code exists yet (see backend/README.md); this keeps
# `docker compose up` runnable end-to-end while the real app is built.
FROM python:3.12-slim

WORKDIR /app

# requirements.txt will be added once backend dependencies are chosen.
COPY requirements.txt* ./
RUN if [ -f requirements.txt ]; then pip install --no-cache-dir -r requirements.txt; fi

COPY . .

CMD ["python", "-c", "print('AccessAble backend placeholder — no application yet'); import time; time.sleep(3600)"]
