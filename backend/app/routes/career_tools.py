
import json
import logging

from datetime import datetime
from urllib.parse import urlencode
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
    status,
)

from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import settings
from app.auth.dependencies import get_current_user
from app.database.connection import Base, engine, get_db
from app.models.user import User
from app.models.career_application import CareerApplication
from app.services.gemini_service import generate_ai_response


logger = logging.getLogger(__name__)


# =====================================================
# DATABASE
# =====================================================

Base.metadata.create_all(bind=engine)


# =====================================================
# ROUTER
# =====================================================

router = APIRouter(
    prefix="/api/career-tools",
    tags=["Career Tools"],
)


# =====================================================
# AUTHENTICATION
# =====================================================

def authenticated_user(
    user: User = Depends(get_current_user),
) -> User:
    return user


# =====================================================
# GEMINI AI HELPER
# =====================================================

def generate_career_content(prompt: str) -> str:

    try:
        result = generate_ai_response(prompt)

        if not result or not result.strip():
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty response.",
            )

        return result.strip()

    except HTTPException:
        raise

    except Exception:
        logger.exception("Career AI generation failed.")

        raise HTTPException(
            status_code=503,
            detail="AI service is temporarily unavailable. Please try again.",
        ) from None


# =====================================================
# REQUEST SCHEMAS
# =====================================================

class ResumeBuilderRequest(BaseModel):
    details: str = Field(min_length=20, max_length=10000)
    target_role: str = Field(default="", max_length=150)


class CoverLetterRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    target_role: str = Field(min_length=2, max_length=150)
    company: str = Field(min_length=2, max_length=200)
    skills: str = Field(min_length=2, max_length=3000)
    experience: str = Field(default="", max_length=5000)
    job_description: str = Field(default="", max_length=10000)
    tone: str = Field(default="professional", max_length=50)


class LinkedInRequest(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    target_role: str = Field(min_length=2, max_length=150)
    skills: str = Field(min_length=2, max_length=3000)
    experience: str = Field(default="", max_length=5000)
    projects: str = Field(default="", max_length=5000)
    current_headline: str = Field(default="", max_length=300)


class CareerRoadmapRequest(BaseModel):
    target_role: str = Field(min_length=2, max_length=150)
    current_skills: str = Field(min_length=2, max_length=3000)
    experience_level: str = Field(default="fresher", max_length=50)
    learning_hours_per_day: int = Field(default=2, ge=1, le=12)
    duration_weeks: int = Field(default=12, ge=2, le=52)


class ApplicationCreate(BaseModel):
    company: str = Field(min_length=1, max_length=200)
    job_title: str = Field(min_length=1, max_length=200)
    job_url: str | None = Field(default=None, max_length=1000)
    location: str | None = Field(default=None, max_length=200)
    employment_type: str | None = Field(default=None, max_length=100)
    status: str = Field(default="Applied", max_length=50)
    applied_date: datetime | None = None
    notes: str | None = Field(default=None, max_length=5000)


class ApplicationUpdate(BaseModel):
    company: str | None = Field(default=None, min_length=1, max_length=200)
    job_title: str | None = Field(default=None, min_length=1, max_length=200)
    job_url: str | None = Field(default=None, max_length=1000)
    location: str | None = Field(default=None, max_length=200)
    employment_type: str | None = Field(default=None, max_length=100)
    status: str | None = Field(default=None, max_length=50)
    applied_date: datetime | None = None
    notes: str | None = Field(default=None, max_length=5000)


# =====================================================
# 1. AI RESUME BUILDER
# =====================================================

@router.post("/resume-builder")
def resume_builder(
    body: ResumeBuilderRequest,
    user: User = Depends(authenticated_user),
):

    prompt = f"""
You are an expert professional resume writer.

Create a polished, ATS-friendly resume.

Use ONLY the facts provided by the candidate.
Never invent skills, experience, qualifications,
certifications, achievements or metrics.

Target role: {body.target_role or "Not specified"}

Candidate information:
{body.details}

Include:
1. Professional Summary
2. Technical Skills
3. Work Experience
4. Projects
5. Education
6. Certifications
7. Achievements

Use clear headings and professional formatting.
Use placeholders where information is missing.
"""

    result = generate_career_content(prompt)

    return {
        "success": True,
        "resume": result,
    }


# =====================================================
# 2. COVER LETTER GENERATOR
# =====================================================

@router.post("/cover-letter")
def cover_letter(
    body: CoverLetterRequest,
    user: User = Depends(authenticated_user),
):

    prompt = f"""
You are a professional cover letter writer.

Create a tailored job application cover letter.

Candidate: {body.full_name}
Target Role: {body.target_role}
Company: {body.company}
Tone: {body.tone}

Skills:
{body.skills}

Experience:
{body.experience or "Not provided"}

Job Description:
{body.job_description or "Not provided"}

Instructions:
- Use only candidate-provided facts.
- Never invent achievements.
- Highlight relevant skills.
- Keep the letter concise.
- Include greeting and professional closing.
- Make it ATS and recruiter friendly.
"""

    result = generate_career_content(prompt)

    return {
        "success": True,
        "cover_letter": result,
    }


# =====================================================
# 3. LINKEDIN PROFILE OPTIMIZER
# =====================================================

@router.post("/linkedin-optimizer")
def linkedin_optimizer(
    body: LinkedInRequest,
    user: User = Depends(authenticated_user),
):

    prompt = f"""
You are an expert LinkedIn profile optimization coach.

Candidate Name: {body.full_name}
Target Role: {body.target_role}

Current Headline:
{body.current_headline or "Not provided"}

Skills:
{body.skills}

Experience:
{body.experience or "Not provided"}

Projects:
{body.projects or "Not provided"}

Generate:

1. Three professional headlines.
2. LinkedIn About section.
3. Recommended skills.
4. Improved experience descriptions.
5. Improved project descriptions.
6. Recruiter search keywords.
7. Five profile improvement tips.

Never invent qualifications or achievements.
Mark missing information for verification.
"""

    result = generate_career_content(prompt)

    return {
        "success": True,
        "linkedin_optimization": result,
    }


# =====================================================
# 4. CAREER ROADMAP GENERATOR
# =====================================================

@router.post("/career-roadmap")
def career_roadmap(
    body: CareerRoadmapRequest,
    user: User = Depends(authenticated_user),
):

    prompt = f"""
You are an experienced technical career mentor.

Create a practical and measurable career roadmap.

Target Role: {body.target_role}
Current Skills: {body.current_skills}
Experience Level: {body.experience_level}
Daily Learning Hours: {body.learning_hours_per_day}
Duration: {body.duration_weeks} weeks

Include:

1. Skill gap analysis.
2. Weekly learning schedule.
3. Technologies to learn.
4. Practical projects.
5. GitHub portfolio strategy.
6. DSA preparation.
7. Interview preparation.
8. Weekly assignments.
9. Final job readiness checklist.

Make the roadmap realistic for the candidate.
"""

    result = generate_career_content(prompt)

    return {
        "success": True,
        "career_roadmap": result,
    }


# =====================================================
# 5. REAL-TIME JOB SEARCH - JSEARCH RAPIDAPI
# =====================================================

@router.get("/job-search")
def job_search(
    query: str = Query(min_length=2, max_length=150),
    location: str = Query(default="India", max_length=100),
    page: int = Query(default=1, ge=1, le=20),
    user: User = Depends(authenticated_user),
):

    # Get RapidAPI key from backend configuration.
    api_key = (
        settings.JSEARCH_API_KEY.get_secret_value()
        if settings.JSEARCH_API_KEY
        else None
    )

    if not api_key:
        raise HTTPException(
            status_code=503,
            detail="JSEARCH_API_KEY is missing in backend .env.",
        )

    # Current JSearch RapidAPI endpoint.
    # Legacy /search endpoint may return 404.
    base_url = "https://jsearch.p.rapidapi.com/search-v2"

    params = urlencode({
        "query": f"{query} jobs in {location}",
        "num_pages": 1,
        "country": "in",
    })

    url = f"{base_url}?{params}"

    request = Request(
        url,
        headers={
            "X-RapidAPI-Key": api_key,
            "X-RapidAPI-Host": "jsearch.p.rapidapi.com",
            "Accept": "application/json",
        },
        method="GET",
    )

    try:

        with urlopen(request, timeout=30) as response:
            raw_response = response.read().decode("utf-8")
            payload = json.loads(raw_response)

        if not isinstance(payload, dict):
            raise HTTPException(
                status_code=502,
                detail="JSearch returned an invalid response.",
            )

        # Check provider-level errors.
        if payload.get("status") == "ERROR":

            provider_error = payload.get("error", {})

            logger.error(
                "JSearch API error: %s",
                provider_error,
            )

            error_message = (
                provider_error.get("message", "JSearch API error.")
                if isinstance(provider_error, dict)
                else str(provider_error)
            )

            raise HTTPException(
                status_code=502,
                detail=error_message,
            )

        # New search-v2 response:
        # data = {
        #     "jobs": [...],
        #     "cursor": "..."
        # }

        response_data = payload.get("data", {})

        if isinstance(response_data, list):
            # Compatibility with older response format.
            raw_jobs = response_data
            next_cursor = None

        elif isinstance(response_data, dict):
            raw_jobs = response_data.get("jobs", [])
            next_cursor = response_data.get("cursor")

        else:
            raw_jobs = []
            next_cursor = None

        jobs = []

        for item in raw_jobs:

            if not isinstance(item, dict):
                continue

            location_parts = [
                item.get("job_city"),
                item.get("job_state"),
                item.get("job_country"),
            ]

            job_location = ", ".join(
                str(part)
                for part in location_parts
                if part
            )

            if not job_location:
                job_location = (
                    "Remote"
                    if item.get("job_is_remote")
                    else location
                )

            apply_url = (
                item.get("job_apply_link")
                or item.get("job_google_link")
            )

            jobs.append({

                "job_id": item.get("job_id"),

                "title": item.get("job_title"),

                "company": item.get("employer_name"),

                "location": job_location,

                "employment_type": item.get(
                    "job_employment_type"
                ),

                "is_remote": item.get("job_is_remote"),

                "description": item.get("job_description"),

                "apply_url": apply_url,

                "posted_at": item.get(
                    "job_posted_at_datetime_utc"
                ),

                # Existing frontend compatibility fields
                "job_title": item.get("job_title"),

                "employer_name": item.get("employer_name"),

                "job_city": item.get("job_city"),

                "job_country": item.get("job_country"),

                "job_description": item.get("job_description"),

                "job_apply_link": apply_url,

                "job_employment_type": item.get(
                    "job_employment_type"
                ),

            })

        return {
            "success": True,
            "source": "JSearch RapidAPI",
            "query": query,
            "location": location,
            "count": len(jobs),
            "jobs": jobs,
            "next_cursor": next_cursor,
            "page": page,
        }

    except HTTPException:
        raise

    except HTTPError as exc:

        error_body = exc.read().decode(
            "utf-8",
            errors="replace",
        )

        logger.error(
            "JSearch HTTP error | Status: %s | Response: %s",
            exc.code,
            error_body[:2000],
        )

        raise HTTPException(
            status_code=502,
            detail={
                "message": "JSearch RapidAPI request failed.",
                "provider_status": exc.code,
                "provider_response": error_body[:1000],
            },
        ) from None

    except (URLError, TimeoutError):

        logger.exception("JSearch connection error.")

        raise HTTPException(
            status_code=502,
            detail="Could not connect to JSearch RapidAPI.",
        ) from None

    except json.JSONDecodeError:

        logger.exception("JSearch returned invalid JSON.")

        raise HTTPException(
            status_code=502,
            detail="JSearch returned an invalid JSON response.",
        ) from None

    except Exception:

        logger.exception("JSearch request failed.")

        raise HTTPException(
            status_code=502,
            detail="Unable to retrieve live job listings.",
        ) from None


# =====================================================
# APPLICATION TRACKER SERIALIZER
# =====================================================

def serialize_application(record: CareerApplication):

    return {
        "id": record.id,
        "company": record.company,
        "job_title": record.job_title,
        "job_url": record.job_url,
        "location": record.location,
        "employment_type": record.employment_type,
        "status": record.status,

        "applied_date": (
            record.applied_date.isoformat()
            if record.applied_date
            else None
        ),

        "notes": record.notes,

        "created_at": (
            record.created_at.isoformat()
            if record.created_at
            else None
        ),

        "updated_at": (
            record.updated_at.isoformat()
            if record.updated_at
            else None
        ),
    }


# =====================================================
# 6. APPLICATION TRACKER - CREATE
# =====================================================

@router.post(
    "/applications",
    status_code=status.HTTP_201_CREATED,
)
def create_application(
    body: ApplicationCreate,
    db: Session = Depends(get_db),
    user: User = Depends(authenticated_user),
):

    record = CareerApplication(
        user_id=user.id,
        **body.model_dump(),
    )

    try:

        db.add(record)
        db.commit()
        db.refresh(record)

        return {
            "success": True,
            "message": "Application saved successfully.",
            "application": serialize_application(record),
        }

    except Exception:

        db.rollback()

        logger.exception("Application creation failed.")

        raise HTTPException(
            status_code=500,
            detail="Unable to save application.",
        ) from None


# =====================================================
# 6. APPLICATION TRACKER - LIST
# =====================================================

@router.get("/applications")
def list_applications(
    db: Session = Depends(get_db),
    user: User = Depends(authenticated_user),
):

    records = db.scalars(
        select(CareerApplication)
        .where(CareerApplication.user_id == user.id)
        .order_by(CareerApplication.created_at.desc())
    ).all()

    return {
        "success": True,
        "count": len(records),
        "applications": [
            serialize_application(record)
            for record in records
        ],
    }


# =====================================================
# 6. APPLICATION TRACKER - UPDATE
# =====================================================

@router.patch("/applications/{application_id}")
def update_application(
    application_id: int,
    body: ApplicationUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(authenticated_user),
):

    record = db.scalar(
        select(CareerApplication).where(
            CareerApplication.id == application_id,
            CareerApplication.user_id == user.id,
        )
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    updates = body.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(record, field, value)

    try:

        db.commit()
        db.refresh(record)

        return {
            "success": True,
            "message": "Application updated successfully.",
            "application": serialize_application(record),
        }

    except Exception:

        db.rollback()

        logger.exception("Application update failed.")

        raise HTTPException(
            status_code=500,
            detail="Unable to update application.",
        ) from None


# =====================================================
# 6. APPLICATION TRACKER - DELETE
# =====================================================

@router.delete("/applications/{application_id}")
def delete_application(
    application_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(authenticated_user),
):

    record = db.scalar(
        select(CareerApplication).where(
            CareerApplication.id == application_id,
            CareerApplication.user_id == user.id,
        )
    )

    if record is None:
        raise HTTPException(
            status_code=404,
            detail="Application not found.",
        )

    try:

        db.delete(record)
        db.commit()

        return {
            "success": True,
            "message": "Application deleted successfully.",
        }

    except Exception:

        db.rollback()

        logger.exception("Application deletion failed.")

        raise HTTPException(
            status_code=500,
            detail="Unable to delete application.",
        ) from None
