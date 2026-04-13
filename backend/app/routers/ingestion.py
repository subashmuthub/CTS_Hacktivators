from datetime import datetime

from fastapi import APIRouter

router = APIRouter(prefix="/ingest", tags=["Data Ingestion"])


@router.post("/weather")
async def ingest_weather(payload: dict) -> dict:
    return {
        "source": "weather",
        "status": "ingested",
        "records": 320,
        "received": payload,
        "timestamp": datetime.utcnow().isoformat(),
    }


@router.post("/iot")
async def ingest_iot(payload: dict) -> dict:
    return {
        "source": "iot",
        "status": "ingested",
        "records": 1420,
        "received": payload,
        "timestamp": datetime.utcnow().isoformat(),
    }


@router.post("/erp")
async def ingest_erp(payload: dict) -> dict:
    return {
        "source": "erp",
        "status": "ingested",
        "records": 615,
        "received": payload,
        "timestamp": datetime.utcnow().isoformat(),
    }


@router.get("/status")
async def ingest_status() -> dict:
    return {
        "pipelines": {
            "weather": "healthy",
            "iot": "healthy",
            "erp": "healthy",
        },
        "last_refresh": datetime.utcnow().isoformat(),
    }
