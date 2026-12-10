from pathlib import Path

from fastapi import APIRouter, status
from fastapi.responses import JSONResponse
from sqlalchemy import text

from app.api.deps import SessionDep
from app.services.external.registry import provider_registry

router = APIRouter()


@router.get("/health", summary="Application & System Health", tags=["Health"])
async def health_check():
    provider_statuses = await provider_registry.get_health_status()
    unhealthy = [
        p.name for p in provider_statuses if p.is_required and p.status != "healthy"
    ]

    return {
        "status": "healthy" if not unhealthy else "degraded",
        "service": "AgriGuard AI Platform",
        "version": "2.0.0",
        "degraded_required_providers": unhealthy,
    }


@router.get("/ready", summary="Application & Database Readiness", tags=["Health"])
async def readiness_check(session: SessionDep):
    try:
        session.exec(text("SELECT 1")).first()
    except Exception:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "unavailable", "database": "error"},
        )

    rag_dir = Path(__file__).resolve().parents[4] / "rag" / "vector_db"
    rag_index_present = rag_dir.is_dir() and any(rag_dir.iterdir())
    return {
        "status": "ready",
        "database": "ok",
        "rag_index_present": rag_index_present,
    }
