import sys
from collections.abc import Awaitable, Callable
from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import Depends, FastAPI, Request, Response
from fastapi.middleware.cors import CORSMiddleware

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


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title=settings.project_name,
    version="2.0.0",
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
