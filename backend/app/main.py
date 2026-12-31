
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import settings, logger

# =====================================================
# EXISTING ROUTERS
# =====================================================

from app.routes import (
    resume,
    interview,
    liveavatar,
    career_tools,
)

# Authentication
from app.auth.router import router as auth_router

# Advanced AI Features (/api/v2)
from app.features import router as features_router


# =====================================================
# DATABASE MODEL REGISTRATION
# =====================================================

# Ensure models are registered before creating missing tables.
from app.models.user import User
from app.models.career_application import CareerApplication

from app.database.connection import Base, engine


# =====================================================
# APPLICATION LIFESPAN
# =====================================================

@asynccontextmanager
async def lifespan(app: FastAPI):

    logger.info("=" * 60)
    logger.info("%s backend is starting...", settings.APP_NAME)
    logger.info("Environment: %s", settings.ENVIRONMENT)
    logger.info("Version: %s", settings.APP_VERSION)

    try:
        # Create missing database tables without replacing existing tables.
        Base.metadata.create_all(bind=engine)

        logger.info("Database initialization completed.")

    except Exception:
        logger.exception("Database initialization failed.")
        raise

    logger.info("All application routers registered.")
    logger.info("HireReady AI backend startup completed.")
    logger.info("=" * 60)

    yield

    logger.info("=" * 60)
    logger.info("%s backend is shutting down...", settings.APP_NAME)
    logger.info("Application shutdown completed.")
    logger.info("=" * 60)


# =====================================================
# FASTAPI APPLICATION
# =====================================================

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description=(
        "HireReady AI - Intelligent career development, "
        "resume optimization, job search and AI interview platform."
    ),
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)


# =====================================================
# CORS CONFIGURATION
# =====================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================================
# ROUTER REGISTRATION
# =====================================================

# 1. Authentication
app.include_router(auth_router)

# 2. Resume Analyzer
app.include_router(resume.router)

# 3. Interview Preparation
app.include_router(interview.router)

# 4. Live AI Interview
app.include_router(liveavatar.router)

# 5. Existing Advanced AI Features
app.include_router(features_router)

# 6. New Career Tools
app.include_router(career_tools.router)


# =====================================================
# GLOBAL EXCEPTION HANDLER
# =====================================================

@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception,
):

    logger.exception(
        "Unhandled application error | Method: %s | Path: %s",
        request.method,
        request.url.path,
    )

    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "message": "An unexpected server error occurred.",
            "detail": (
                str(exc)
                if settings.DEBUG
                else "Please try again later."
            ),
        },
    )


# =====================================================
# ROOT ENDPOINT
# =====================================================

@app.get("/", tags=["System"])
async def root():

    return {
        "success": True,
        "message": "Welcome to HireReady AI API",
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "status": "running",
        "documentation": "/docs",
    }


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/api/health", tags=["System"])
async def health_check():

    return {
        "success": True,
        "status": "healthy",
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION,
    }


# =====================================================
# APPLICATION INFORMATION
# =====================================================

@app.get("/api/info", tags=["System"])
async def application_info():

    return {
        "success": True,
        "application": settings.APP_NAME,
        "version": settings.APP_VERSION,
        "environment": settings.ENVIRONMENT,

        "features": [
            "User Authentication",
            "AI Resume Analyzer",
            "AI Resume Builder",
            "Cover Letter Generator",
            "LinkedIn Profile Optimizer",
            "Personalized Career Roadmap",
            "Live Job Search",
            "Application Tracker",
            "Interview Preparation",
            "Job Description Matcher",
            "AI Mock Interview",
            "Live AI Interview",
            "Advanced AI Career Assistant",
        ],
    }


# =====================================================
# API STATUS
# =====================================================

@app.get("/api/status", tags=["System"])
async def api_status():

    return {
        "success": True,
        "backend": "online",
        "gemini_configured": bool(
            settings.GEMINI_API_KEY.get_secret_value()
        ),
        "jsearch_configured": bool(
            settings.JSEARCH_API_KEY
            and settings.JSEARCH_API_KEY.get_secret_value()
        ),
        "liveavatar_configured": bool(
            settings.LIVEAVATAR_API_KEY
        ),
        "database": "configured",
    }
