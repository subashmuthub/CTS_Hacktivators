from datetime import datetime
from random import randint, uniform

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/predict", tags=["Prediction"])


class PredictionInput(BaseModel):
    lane_id: str = Field(..., examples=["IN-CHE-BLR"])
    horizon_hours: int = Field(default=48, ge=1, le=168)


@router.post("/disruption")
async def predict_disruption(payload: PredictionInput) -> dict:
    probability = round(uniform(0.55, 0.9), 2)
    impact_hours = randint(2, 9)
    return {
        "lane_id": payload.lane_id,
        "horizon_hours": payload.horizon_hours,
        "disruption_probability": probability,
        "eta_impact_hours": impact_hours,
        "model": "LSTM",
        "generated_at": datetime.utcnow().isoformat(),
    }


@router.post("/risk-score")
async def predict_risk_score(payload: PredictionInput) -> dict:
    risk_score = randint(45, 96)
    severity = "HIGH" if risk_score >= 80 else "MEDIUM" if risk_score >= 60 else "LOW"
    return {
        "lane_id": payload.lane_id,
        "risk_score": risk_score,
        "severity": severity,
        "model": "XGBoost",
        "factors": ["weather", "supplier_delay", "port_congestion"],
        "generated_at": datetime.utcnow().isoformat(),
    }


@router.get("/history")
async def prediction_history() -> list[dict]:
    return [
        {"lane_id": "IN-CHE-BLR", "risk": 74, "timestamp": "2026-04-13T18:00:00Z"},
        {"lane_id": "IN-BOM-HYD", "risk": 59, "timestamp": "2026-04-13T17:30:00Z"},
        {"lane_id": "IN-PUN-DEL", "risk": 81, "timestamp": "2026-04-13T17:00:00Z"},
    ]


@router.get("/confidence")
async def prediction_confidence() -> dict:
    return {
        "model_version": "v1.0.0",
        "confidence_band": "0.79-0.88",
        "calibration_status": "stable",
    }
