from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.feature_flags import router as feature_flag_router
from app.api.environment import router as environment_router
from app.api.evaluation import router as evaluation_router
from app.api.targeting_rules import router as targeting_rule_router
from app.models.user_group import UserGroup
from app.models.user_group_membership import UserGroupMembership

app = FastAPI(
    title="Application Feature Planning & Release Governance API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(environment_router)
app.include_router(feature_flag_router)
app.include_router(evaluation_router)
app.include_router(targeting_rule_router)

@app.get("/")
def home():
    return {
        "message": "Application Feature Planning & Release Governance API is running."
    }