from datetime import datetime

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import BaseModel

router = APIRouter(prefix="/alerts", tags=["Alerts"])

_ACTIVE_ALERTS = [
    {
        "id": "AL-901",
        "severity": "HIGH",
        "message": "Cyclone warning near Chennai port impacting 24 shipments.",
        "time": "2 min ago",
    },
    {
        "id": "AL-887",
        "severity": "MEDIUM",
        "message": "Supplier delay detected for semiconductor lot SC-44.",
        "time": "8 min ago",
    },
]


class AcknowledgeInput(BaseModel):
    alert_id: str


@router.get("/active")
async def alerts_active() -> list[dict]:
    return _ACTIVE_ALERTS


@router.post("/acknowledge")
async def alerts_acknowledge(payload: AcknowledgeInput) -> dict:
    return {
        "status": "acknowledged",
        "alert_id": payload.alert_id,
        "acked_at": datetime.utcnow().isoformat(),
    }


@router.get("/history")
async def alerts_history() -> list[dict]:
    return [
        *_ACTIVE_ALERTS,
        {
            "id": "AL-864",
            "severity": "LOW",
            "message": "Traffic congestion on Bengaluru-Hosur corridor.",
            "time": "14 min ago",
        },
    ]


@router.websocket("/ws/alerts")
async def alerts_ws(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        await websocket.send_json({"event": "connected", "channel": "alerts"})
        await websocket.send_json(
            {
                "event": "alert",
                "id": "AL-901",
                "severity": "HIGH",
                "message": "Cyclone warning escalation detected.",
            }
        )
        await websocket.send_json(
            {
                "event": "alert",
                "id": "AL-902",
                "severity": "MEDIUM",
                "message": "Warehouse queue time increased by 23%.",
            }
        )
    except WebSocketDisconnect:
        return
    finally:
        await websocket.close()
