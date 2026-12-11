import json
import logging
import math
import re
import sys
import threading
import time
import uuid
from collections import defaultdict, deque
from collections.abc import Awaitable, Callable
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

_REPO_ROOT = str(Path(__file__).resolve().parents[2])
if _REPO_ROOT not in sys.path:
    sys.path.insert(0, _REPO_ROOT)

from app.api.deps import verify_api_key
from app.api.routes import (
    advisory,
    biodiversity,
    disease,
    environment,
    farm,
    health,
    location,
    news,
    providers,
    soil,
    weather,
)
from app.core.config import settings
from app.db.session import create_db_and_tables

request_logger = logging.getLogger("agriguard.request")
_REQUEST_ID_PATTERN = re.compile(r"^[A-Za-z0-9._-]{1,64}$")

# shortcut: in-memory per-process sliding window; upgrade to Redis rate limiter for multi-worker deployments
_RATE_LIMIT_WINDOW_S = 60.0
_rate_limit_lock = threading.Lock()
_rate_limit_buckets: dict[str, deque[float]] = defaultdict(deque)


def reset_rate_limiter() -> None:
    """Clear in-memory sliding-window buckets (used by tests)."""
    with _rate_limit_lock:
        _rate_limit_buckets.clear()


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _resolve_request_id(raw_request_id: str | None) -> str:
    if raw_request_id and _REQUEST_ID_PATTERN.fullmatch(raw_request_id):
        return raw_request_id
    return uuid.uuid4().hex


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.auto_create_tables:
        create_db_and_tables()
    yield


app = FastAPI(
    title=settings.project_name,
    version="2.2.0",
    description="AgriGuard AI — Context-Aware Agricultural Intelligence & Advisory Platform",
    openapi_url=f"{settings.api_v1_prefix}/openapi.json",
    lifespan=lifespan,
)

# Configure CORS restricted to configured allowed origins
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
)


@app.middleware("http")
async def rate_limit_middleware(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    limit = settings.rate_limit_per_minute
    path = request.url.path
    is_probe = path in (
        "/health",
        f"{settings.api_v1_prefix}/health",
        "/ready",
        f"{settings.api_v1_prefix}/ready",
    )
    if limit <= 0 or is_probe or not path.startswith(settings.api_v1_prefix):
        return await call_next(request)

    now = time.monotonic()
    client_key = _client_ip(request)
    with _rate_limit_lock:
        bucket = _rate_limit_buckets[client_key]
        cutoff = now - _RATE_LIMIT_WINDOW_S
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= limit:
            retry_after = max(1, math.ceil(_RATE_LIMIT_WINDOW_S - (now - bucket[0])))
            return JSONResponse(
                status_code=429,
                content={"detail": "Rate limit exceeded. Try again later."},
                headers={
                    "Retry-After": str(retry_after),
                    "X-RateLimit-Limit": str(limit),
                    "X-RateLimit-Remaining": "0",
                },
            )
        bucket.append(now)
        remaining = max(0, limit - len(bucket))

    response = await call_next(request)
    response.headers.setdefault("X-RateLimit-Limit", str(limit))
    response.headers.setdefault("X-RateLimit-Remaining", str(remaining))
    return response


@app.middleware("http")
async def add_security_headers(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    if request.url.path.startswith(settings.api_v1_prefix):
        response.headers.setdefault("Cache-Control", "no-store")
    return response


@app.middleware("http")
async def request_id_middleware(
    request: Request,
    call_next: Callable[[Request], Awaitable[Response]],
) -> Response:
    request_id = _resolve_request_id(request.headers.get("x-request-id"))
    start = time.perf_counter()
    response = await call_next(request)
    duration_ms = round((time.perf_counter() - start) * 1000, 2)
    response.headers["X-Request-ID"] = request_id
    request_logger.disabled = False
    request_logger.info(
        json.dumps(
            {
                "request_id": request_id,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            }
        )
    )
    return response


# Health endpoints remain unauthenticated for liveness/readiness probes
app.include_router(health.router, include_in_schema=False)
app.include_router(health.router, prefix=settings.api_v1_prefix)

# Protected API V1 routes (open when settings.api_key is empty)
_api_dependencies = [Depends(verify_api_key)]
app.include_router(
    farm.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    location.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    weather.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    environment.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    providers.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    news.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    biodiversity.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    disease.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    soil.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
app.include_router(
    advisory.router, prefix=settings.api_v1_prefix, dependencies=_api_dependencies
)
