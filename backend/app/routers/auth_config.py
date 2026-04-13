from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter(tags=["Auth & Config"])

_THRESHOLDS = {"low": 40, "medium": 70, "high": 85}


class LoginInput(BaseModel):
    username: str
    password: str


class ThresholdInput(BaseModel):
    low: int
    medium: int


@router.post("/auth/login")
async def auth_login(payload: LoginInput) -> dict:
    return {
        "access_token": f"demo-token-for-{payload.username}",
        "token_type": "bearer",
    }


@router.post("/auth/refresh")
async def auth_refresh() -> dict:
    return {
        "access_token": "demo-refreshed-token",
        "token_type": "bearer",
    }


@router.get("/config/thresholds")
async def config_get_thresholds() -> dict:
    return _THRESHOLDS


@router.put("/config/thresholds")
async def config_update_thresholds(payload: ThresholdInput) -> dict:
    _THRESHOLDS["low"] = payload.low
    _THRESHOLDS["medium"] = payload.medium
    _THRESHOLDS["high"] = max(payload.medium + 10, 85)
    return {"status": "updated", **_THRESHOLDS}
