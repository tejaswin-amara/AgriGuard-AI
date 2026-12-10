FROM python:3.12-slim@sha256:5b5fe805d367f8f5a359ded6ab2652b7f9a206453ee6ee789c0045ba6ec15016

WORKDIR /app

# Install dependencies for psycopg2 and ml libraries
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc \
    && rm -rf /var/lib/apt/lists/*

COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy all code needed and set up non-root runtime user
RUN groupadd --system appuser \
    && useradd --system --gid appuser --create-home appuser

COPY --chown=appuser:appuser backend /app/backend
COPY --chown=appuser:appuser models /app/models
COPY --chown=appuser:appuser rag /app/rag
RUN mkdir -p /app/rag/vector_db && chown -R appuser:appuser /app/rag/vector_db /app

WORKDIR /app/backend
ENV PYTHONPATH=/app

USER appuser

# For production deployments, run `alembic upgrade head` as a pre-start release step
# and start with `AUTO_CREATE_TABLES=false`.
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
