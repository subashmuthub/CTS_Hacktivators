from fastapi import APIRouter

router = APIRouter(tags=["Dashboard & Analytics"])


@router.get("/dashboard/metrics")
async def dashboard_metrics() -> dict:
    return {
        "disruptions_predicted": 148,
        "active_high_risk_lanes": 19,
        "on_time_delivery": 92.4,
        "estimated_cost_saved": 870000,
    }


@router.get("/dashboard/supply-flow")
async def dashboard_supply_flow() -> dict:
    return {
        "warehouses_online": 12,
        "in_transit_shipments": 487,
        "blocked_shipments": 21,
        "flow_health": "stable",
    }


@router.get("/suppliers/reliability")
async def suppliers_reliability() -> list[dict]:
    return [
        {"supplier": "Supplier-A", "reliability_score": 91},
        {"supplier": "Supplier-B", "reliability_score": 83},
        {"supplier": "Supplier-C", "reliability_score": 76},
    ]


@router.get("/dashboard/export")
async def dashboard_export() -> dict:
    return {
        "status": "ready",
        "format": "csv",
        "download": "/exports/dashboard-latest.csv",
    }
