from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import alerts, auth_config, dashboard, ingestion, prediction, routes

app = FastAPI(
    title="Hacktivators Supply Chain Disruption API",
    version="1.0.0",
    description="FastAPI backend for ingestion, prediction, alerts, route optimization, and dashboard analytics.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ingestion.router)
app.include_router(prediction.router)
app.include_router(alerts.router)
app.include_router(routes.router)
app.include_router(dashboard.router)
app.include_router(auth_config.router)


@app.get("/health")
async def health() -> dict:
    return {"status": "ok", "service": "hacktivators-backend"}
