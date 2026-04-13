from random import randint

from fastapi import APIRouter
from pydantic import BaseModel, Field

router = APIRouter(prefix="/routes", tags=["Route Optimization"])


class RouteRequest(BaseModel):
    origin: str
    destination: str


class ApplyRouteRequest(BaseModel):
    selected_path: int = Field(..., ge=1)
    origin: str
    destination: str


@router.post("/optimize")
async def optimize_route(payload: RouteRequest) -> list[dict]:
    return [
        {
            "rank": 1,
            "path": f"{payload.origin} -> Krishnagiri -> {payload.destination}",
            "eta": "12h 20m",
            "cost": "Rs. 42000",
            "risk": "Low",
        },
        {
            "rank": 2,
            "path": f"{payload.origin} -> Vellore -> {payload.destination}",
            "eta": "11h 45m",
            "cost": "Rs. 47500",
            "risk": "Medium",
        },
    ]


@router.get("/alternatives")
async def route_alternatives() -> list[dict]:
    return [
        {"path": "Route-A", "eta": "13h", "cost": "Rs. 39800", "risk": "Medium"},
        {"path": "Route-B", "eta": "12h", "cost": "Rs. 44000", "risk": "Low"},
    ]


@router.post("/apply")
async def route_apply(payload: ApplyRouteRequest) -> dict:
    return {
        "status": "applied",
        "route_id": f"R-{randint(10, 99)}",
        "selected_path": payload.selected_path,
        "origin": payload.origin,
        "destination": payload.destination,
    }


@router.get("/cost-estimate")
async def route_cost_estimate() -> dict:
    return {
        "estimated_cost": "Rs. 41900",
        "fuel": "Rs. 14200",
        "toll": "Rs. 4500",
        "handling": "Rs. 3200",
    }
