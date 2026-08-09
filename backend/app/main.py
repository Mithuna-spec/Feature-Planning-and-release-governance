from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.feature_flags import router as feature_flag_router
from app.api.environment import router as environment_router
from app.api.evaluation import router as evaluation_router
from app.api.targeting_rules import router as targeting_rule_router
from app.api.user_groups import router as user_groups_router
from app.api.feature_flag_override import router as feature_flag_override_router
from app.database.redis import redis_client
from app.api.audit_logs import router as audit_log_router
from app.api.evaluation_analytics import (
    router as evaluation_analytics_router,
)
from app.scheduler import start_scheduler
from app.api.auth import router as auth_router
from app.api.cleanup import router as cleanup_router
from app.api.dashboard import router as dashboard_router



app = FastAPI(
    title="Application Feature Planning & Release Governance API",
    version="1.0.0"
)

@app.on_event("startup")
def startup_event():
    try:
        redis_client.ping()
        print("✅ Redis connected successfully.")
    except Exception as e:
        print(f"❌ Redis connection failed: {e}")

    start_scheduler()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://localhost:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(environment_router)
app.include_router(feature_flag_router)
app.include_router(evaluation_router)
app.include_router(targeting_rule_router)
app.include_router(user_groups_router)
app.include_router(feature_flag_override_router)
app.include_router(audit_log_router)
app.include_router(evaluation_analytics_router)
app.include_router(auth_router)
app.include_router(cleanup_router)
app.include_router(dashboard_router)

@app.get("/")
def home():
    return {
        "message": "Application Feature Planning & Release Governance API is running."
    }