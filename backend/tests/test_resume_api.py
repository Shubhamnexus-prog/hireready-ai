
import json
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.main import app


client = TestClient(app)

VALID_JOB_DESCRIPTION = """
We are looking for a Python Developer.
Required skills: Python, FastAPI, SQL, React.
Experience: 2 years.
Bachelor's degree preferred.
"""

VALID_AI_RESPONSE = {
    "job_role": "Python Developer",
    "strengths": [
        "Good Python programming knowledge",
        "Experience with FastAPI",
        "Knowledge of SQL databases"
    ],
    "improvements": [
        "Add more project details",
        "Include measurable achievements"
    ],
    "summary": "The candidate has a good foundation for this role."
}

FAKE_RESUME_TEXT = """
Python FastAPI SQL React developer
2 years experience
BCA graduate
"""


def fake_extract_resume_text(file_bytes, filename):
    return FAKE_RESUME_TEXT


def fake_generate_ai_response(prompt):
    return json.dumps(VALID_AI_RESPONSE)


def upload_resume(
    filename="resume.pdf",
    content=b"%PDF-1.4 fake resume content",
    job_description=VALID_JOB_DESCRIPTION
):
    return client.post(
        "/api/analyze-jd",
        files={
            "resume": (
                filename,
                content,
                "application/pdf"
            )
        },
        data={
            "job_description": job_description
        }
    )


# =====================================================
# SUCCESS TESTS
# =====================================================

@patch(
    "app.routes.resume.generate_ai_response",
    side_effect=fake_generate_ai_response
)
@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=fake_extract_resume_text
)
def test_analyze_resume_success(mock_extract, mock_gemini):

    response = upload_resume()

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["filename"] == "resume.pdf"
    assert data["resume_text_length"] > 0

    analysis = data["analysis"]

    assert isinstance(analysis["ats_score"], int)
    assert 0 <= analysis["ats_score"] <= 100

    assert "score_breakdown" in analysis
    assert "matching_skills" in analysis
    assert "missing_skills" in analysis
    assert "experience_analysis" in analysis
    assert "education_analysis" in analysis

    assert analysis["job_role"] == "Python Developer"
    assert isinstance(analysis["strengths"], list)
    assert isinstance(analysis["improvements"], list)


@patch(
    "app.routes.resume.generate_ai_response",
    side_effect=fake_generate_ai_response
)
@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=fake_extract_resume_text
)
def test_analyze_docx_resume_success(mock_extract, mock_gemini):

    response = client.post(
        "/api/analyze-jd",
        files={
            "resume": (
                "resume.docx",
                b"fake docx content",
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            )
        },
        data={
            "job_description": VALID_JOB_DESCRIPTION
        }
    )

    assert response.status_code == 200

    data = response.json()

    assert data["success"] is True
    assert data["filename"] == "resume.docx"
    assert "analysis" in data


# =====================================================
# FILE VALIDATION TESTS
# =====================================================

def test_analyze_resume_invalid_file():

    response = upload_resume(
        filename="resume.txt",
        content=b"Some resume content"
    )

    assert response.status_code == 400


def test_analyze_resume_empty_file():

    response = upload_resume(
        filename="resume.pdf",
        content=b""
    )

    assert response.status_code in (400, 422)


def test_analyze_resume_oversized_file():

    large_content = b"A" * (10 * 1024 * 1024 + 1)

    response = upload_resume(
        filename="large_resume.pdf",
        content=large_content
    )

    assert response.status_code in (400, 413, 422)


# =====================================================
# JOB DESCRIPTION VALIDATION TESTS
# =====================================================

def test_analyze_resume_empty_job_description():

    response = upload_resume(
        job_description=""
    )

    assert response.status_code in (400, 422)


def test_analyze_resume_long_job_description():

    long_job_description = "Python Developer " * 2000

    response = upload_resume(
        job_description=long_job_description
    )

    assert response.status_code in (400, 413, 422)


# =====================================================
# RESUME EXTRACTION ERROR TEST
# =====================================================

@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=ValueError("Unable to extract resume text")
)
def test_analyze_resume_extraction_failure(mock_extract):

    response = upload_resume()

    assert response.status_code == 400


# =====================================================
# GEMINI ERROR TESTS
# =====================================================

@patch(
    "app.routes.resume.generate_ai_response",
    side_effect=RuntimeError("Gemini API unavailable")
)
@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=fake_extract_resume_text
)
def test_analyze_resume_gemini_failure(mock_extract, mock_gemini):

    response = upload_resume()

    assert response.status_code == 503


@patch(
    "app.routes.resume.generate_ai_response",
    return_value="Invalid AI response"
)
@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=fake_extract_resume_text
)
def test_analyze_resume_invalid_ai_response(mock_extract, mock_gemini):

    response = upload_resume()

    # Current route maps malformed Gemini output to 503.
    assert response.status_code == 503


# =====================================================
# ATS SCORE VALIDATION TEST
# =====================================================

@patch(
    "app.routes.resume.generate_ai_response",
    side_effect=fake_generate_ai_response
)
@patch(
    "app.routes.resume.extract_resume_text",
    side_effect=fake_extract_resume_text
)
def test_analyze_resume_ats_score_is_valid(mock_extract, mock_gemini):

    response = upload_resume()

    assert response.status_code == 200

    analysis = response.json()["analysis"]
    score = analysis["ats_score"]

    assert isinstance(score, int)
    assert 0 <= score <= 100

    breakdown = analysis["score_breakdown"]

    assert breakdown["skills"]["weight"] == 55
    assert breakdown["experience"]["weight"] == 20
    assert breakdown["education"]["weight"] == 10
    assert breakdown["keywords"]["weight"] == 15
