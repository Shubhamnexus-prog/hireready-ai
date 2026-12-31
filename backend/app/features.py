
import time
from functools import lru_cache

import numpy as np

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile
)

from pydantic import BaseModel, Field

from sqlalchemy import Column, Integer, String, Float, select
from sqlalchemy.orm import Session

# Existing authentication system
from app.auth.dependencies import get_current_user

# Existing database system
from app.database.connection import Base, engine

# Existing user model
from app.models.user import User

# Existing AI services
from app.services.gemini_service import generate_ai_response
from app.services.resume_service import extract_resume_text


# =====================================================
# DATABASE CONFIGURATION
# =====================================================

class Score(Base):
    __tablename__ = "scores"

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        index=True,
        nullable=False
    )

    role = Column(String(100), nullable=False)

    score = Column(Float, nullable=False)

    created = Column(
        Float,
        default=time.time
    )


# Create missing tables without replacing existing tables
Base.metadata.create_all(bind=engine)


# =====================================================
# API ROUTER
# =====================================================

router = APIRouter(
    prefix="/api/v2",
    tags=["Advanced AI Features"]
)


# =====================================================
# HELPER: GET CURRENT AUTHENTICATED USER
# =====================================================

def get_authenticated_user(
    user: User = Depends(get_current_user)
) -> User:
    return user


# =====================================================
# 1. RESUME UPLOAD
# =====================================================

@router.post("/resume")
def upload_resume(
    file: UploadFile = File(...),
    user: User = Depends(get_authenticated_user)
):
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a PDF file."
        )

    data = file.file.read(5_000_001)

    if len(data) > 5_000_000:
        raise HTTPException(
            status_code=400,
            detail="Upload a PDF under 5 MB."
        )

    if not data.startswith(b"%PDF"):
        raise HTTPException(
            status_code=400,
            detail="Invalid PDF file."
        )

    try:
        resume_text = extract_resume_text(
            data,
            file.filename
        )

        if not resume_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in this PDF."
            )

        return {
            "success": True,
            "user_id": user.id,
            "resume_text": resume_text
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume extraction failed."
        )


# =====================================================
# 2. SENTENCE TRANSFORMER MODEL
# =====================================================

@lru_cache(maxsize=1)
def model():
    from sentence_transformers import SentenceTransformer

    return SentenceTransformer(
        "all-MiniLM-L6-v2"
    )


# =====================================================
# TEXT CHUNKING
# =====================================================

def chunks(text: str, size: int = 120):

    words = text.split()

    if not words:
        return []

    step = size - 20

    return [
        " ".join(words[i:i + size])
        for i in range(0, len(words), step)
    ]


# =====================================================
# 3. RESUME AND JOB DESCRIPTION MATCHING
# =====================================================

class Pair(BaseModel):

    resume: str = Field(
        min_length=20,
        max_length=30000
    )

    jd: str = Field(
        min_length=20,
        max_length=30000
    )


@router.post("/match")
def match(
    body: Pair,
    user: User = Depends(get_authenticated_user)
):

    resume_chunks = chunks(body.resume)
    jd_chunks = chunks(body.jd)

    if not resume_chunks or not jd_chunks:
        raise HTTPException(
            status_code=400,
            detail="Resume and job description cannot be empty."
        )

    try:
        resume_vectors = model().encode(
            resume_chunks,
            normalize_embeddings=True
        )

        jd_vectors = model().encode(
            jd_chunks,
            normalize_embeddings=True
        )

        # Find the best resume match for each JD chunk
        similarity = jd_vectors @ resume_vectors.T

        score = float(
            np.mean(
                np.max(similarity, axis=1)
            )
        )

        match_score = round(
            max(0.0, min(score, 1.0)) * 100,
            1
        )

        return {
            "success": True,
            "user_id": user.id,
            "match_score": match_score
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume matching failed."
        )


# =====================================================
# 4. AI RESUME BUILDER
# =====================================================

class Details(BaseModel):

    details: str = Field(
        min_length=20,
        max_length=10000
    )


@router.post("/build-resume")
def build_resume(
    body: Details,
    user: User = Depends(get_authenticated_user)
):

    try:
        prompt = (
            "Write a professional one-page ATS-friendly resume "
            "using ONLY the facts provided below. "
            "Never invent skills, qualifications, numbers, "
            "experience or achievements. "
            "Use clear professional sections.\n\n"
            + body.details
        )

        result = generate_ai_response(prompt)

        return {
            "success": True,
            "resume": result
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Resume generation failed."
        )


# =====================================================
# 5. RAG CAREER ASSISTANT
# =====================================================

class Question(BaseModel):

    document: str = Field(
        min_length=20,
        max_length=30000
    )

    question: str = Field(
        min_length=3,
        max_length=1000
    )


@router.post("/ask")
def ask(
    body: Question,
    user: User = Depends(get_authenticated_user)
):

    document_chunks = chunks(body.document)

    if not document_chunks:
        raise HTTPException(
            status_code=400,
            detail="Document cannot be empty."
        )

    try:
        vectors = model().encode(
            document_chunks,
            normalize_embeddings=True
        )

        query_vector = model().encode(
            body.question,
            normalize_embeddings=True
        )

        similarities = vectors @ query_vector

        best_indices = np.argsort(
            similarities
        )[::-1][:3]

        context = "\n---\n".join(
            document_chunks[i]
            for i in best_indices
        )

        prompt = (
            "You are a professional AI career coach. "
            "Answer using the provided context only. "
            "If the answer is not present in the context, "
            "clearly say that the information is unavailable.\n\n"
            f"Context:\n{context}\n\n"
            f"Question: {body.question}"
        )

        answer = generate_ai_response(prompt)

        return {
            "success": True,
            "answer": answer
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Career assistant request failed."
        )


# =====================================================
# 6. ADAPTIVE INTERVIEW QUESTIONS
# =====================================================

class Adaptive(Pair):

    previous_question: str = Field(
        default="",
        max_length=2000
    )

    answer: str = Field(
        default="",
        max_length=5000
    )


@router.post("/next-question")
def next_question(
    body: Adaptive,
    user: User = Depends(get_authenticated_user)
):

    try:
        prompt = (
            "You are an adaptive technical interviewer. "
            "Ask exactly ONE interview question. "
            "If the previous answer was strong, make the next "
            "question harder. If weak, make it easier. "
            "Return only the question.\n\n"
            f"Resume: {body.resume}\n"
            f"Job Description: {body.jd}\n"
            f"Previous Question: {body.previous_question}\n"
            f"Previous Answer: {body.answer}"
        )

        question = generate_ai_response(prompt)

        return {
            "success": True,
            "question": question
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Adaptive question generation failed."
        )


# =====================================================
# 7. INTERVIEW HISTORY MODEL
# =====================================================

class Result(BaseModel):

    role: str = Field(
        min_length=1,
        max_length=100
    )

    score: float = Field(
        ge=0,
        le=100
    )


# =====================================================
# 8. SAVE INTERVIEW HISTORY
# =====================================================

@router.post("/history")
def save_score(
    body: Result,
    user: User = Depends(get_authenticated_user)
):

    db = Session(engine)

    try:
        record = Score(
            user_id=user.id,
            role=body.role,
            score=body.score
        )

        db.add(record)
        db.commit()

        return {
            "success": True,
            "message": "Interview score saved successfully."
        }

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Unable to save interview history."
        )

    finally:
        db.close()


# =====================================================
# 9. GET INTERVIEW HISTORY
# =====================================================

@router.get("/history")
def history(
    user: User = Depends(get_authenticated_user)
):

    db = Session(engine)

    try:
        rows = db.scalars(
            select(Score)
            .where(Score.user_id == user.id)
            .order_by(Score.created.desc())
        ).all()

        return [
            {
                "role": row.role,
                "score": row.score,
                "created": row.created
            }
            for row in rows
        ]

    finally:
        db.close()
