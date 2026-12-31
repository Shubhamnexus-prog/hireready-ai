
from app.services.ats_service import analyze_ats


def test_ats_score_is_within_valid_range():
    result = analyze_ats(
        "Python FastAPI SQL React developer",
        "Python developer required with FastAPI and SQL"
    )

    assert 0 <= result["ats_score"] <= 100


def test_ats_score_is_deterministic():
    resume = "Python FastAPI SQL developer with 2 years experience"
    jd = "Python developer with FastAPI and SQL skills"

    result_one = analyze_ats(resume, jd)
    result_two = analyze_ats(resume, jd)

    assert result_one["ats_score"] == result_two["ats_score"]


def test_matching_skills_are_detected():
    result = analyze_ats(
        "Experienced Python developer with FastAPI and SQL",
        "Required skills: Python, FastAPI and SQL"
    )

    matching_skills = [
        skill.lower() for skill in result["matching_skills"]
    ]

    assert "python" in matching_skills
    assert "fastapi" in matching_skills
    assert "sql" in matching_skills


def test_missing_skills_are_detected():
    result = analyze_ats(
        "Python developer with FastAPI",
        "Required skills: Python, FastAPI, PostgreSQL"
    )

    missing_skills = [
        skill.lower() for skill in result["missing_skills"]
    ]

    assert "postgresql" in missing_skills


def test_score_breakdown_has_correct_weights():
    result = analyze_ats(
        "Python FastAPI SQL developer",
        "Python developer with FastAPI and SQL"
    )

    breakdown = result["score_breakdown"]

    assert breakdown["skills"]["weight"] == 55
    assert breakdown["experience"]["weight"] == 20
    assert breakdown["education"]["weight"] == 10
    assert breakdown["keywords"]["weight"] == 15


def test_ats_response_contains_required_fields():
    result = analyze_ats(
        "Python developer with FastAPI and SQL",
        "Looking for a Python developer with FastAPI and SQL"
    )

    required_fields = [
        "ats_score",
        "overall_match",
        "score_breakdown",
        "matching_skills",
        "missing_skills",
        "skill_categories",
        "experience_analysis",
        "education_analysis",
        "matching_keywords",
        "missing_keywords",
        "recommendations"
    ]

    for field in required_fields:
        assert field in result
