
import re
import logging
from collections import Counter


logger = logging.getLogger("hireready.ats")


# =====================================================
# SKILL DATABASE
# =====================================================

SKILL_CATEGORIES = {
    "programming_languages": [
        "python", "java", "javascript", "typescript",
        "c", "c++", "c#", "php", "go", "rust",
        "ruby", "kotlin", "swift"
    ],

    "frameworks": [
        "fastapi", "django", "flask", "react",
        "angular", "vue", "next.js", "node.js",
        "express", "spring boot", "tensorflow",
        "pytorch", "keras", "langchain", "langgraph"
    ],

    "databases": [
        "sql", "mysql", "postgresql", "mongodb",
        "redis", "sqlite", "oracle", "firebase",
        "elasticsearch", "chromadb", "faiss"
    ],

    "ai_ml": [
        "machine learning", "deep learning",
        "natural language processing", "nlp",
        "generative ai", "genai", "llm",
        "large language models", "rag",
        "retrieval augmented generation",
        "computer vision", "pandas", "numpy",
        "scikit-learn", "openai", "gemini",
        "prompt engineering", "agentic ai"
    ],

    "cloud_devops": [
        "aws", "azure", "google cloud", "gcp",
        "docker", "kubernetes", "jenkins",
        "github actions", "ci/cd", "terraform",
        "linux", "git"
    ],

    "soft_skills": [
        "communication", "leadership",
        "teamwork", "problem solving",
        "critical thinking", "adaptability",
        "time management", "collaboration"
    ]
}


# =====================================================
# TEXT NORMALIZATION
# =====================================================

def normalize_text(text: str) -> str:
    """Normalize text for reliable keyword matching."""

    text = text.lower()
    text = text.replace("&", " and ")
    text = re.sub(r"[^a-z0-9+#./\s-]", " ", text)
    text = re.sub(r"\s+", " ", text)

    return text.strip()


def contains_skill(text: str, skill: str) -> bool:
    """Check skill using word boundaries."""

    escaped_skill = re.escape(skill.lower())

    pattern = (
        r"(?<![a-z0-9])"
        + escaped_skill
        + r"(?![a-z0-9])"
    )

    return bool(re.search(pattern, text))


# =====================================================
# SKILL EXTRACTION
# =====================================================

def extract_skills(text: str) -> dict:
    """Extract recognized skills by category."""

    normalized = normalize_text(text)

    extracted = {}

    for category, skills in SKILL_CATEGORIES.items():

        matched = [
            skill
            for skill in skills
            if contains_skill(normalized, skill)
        ]

        if matched:
            extracted[category] = matched

    return extracted


def flatten_skills(skills: dict) -> set:
    """Convert categorized skills into a set."""

    return {
        skill
        for category_skills in skills.values()
        for skill in category_skills
    }


# =====================================================
# EXPERIENCE ANALYSIS
# =====================================================

def extract_required_experience(text: str):
    """Extract minimum experience requirement from JD."""

    normalized = normalize_text(text)

    patterns = [
        r"(\d+)\+?\s*(?:years|yrs)\s+(?:of\s+)?experience",
        r"experience\s+(?:of\s+)?(\d+)\+?\s*(?:years|yrs)"
    ]

    for pattern in patterns:
        match = re.search(pattern, normalized)

        if match:
            return int(match.group(1))

    return None


def extract_candidate_experience(text: str):
    """Estimate experience from resume wording."""

    normalized = normalize_text(text)

    patterns = [
        r"(\d+)\+?\s*(?:years|yrs)\s+(?:of\s+)?experience",
        r"experience\s+(?:of\s+)?(\d+)\+?\s*(?:years|yrs)"
    ]

    values = []

    for pattern in patterns:
        matches = re.findall(pattern, normalized)

        for value in matches:
            values.append(int(value))

    return max(values) if values else None


def calculate_experience_score(
    resume_text: str,
    job_description: str
) -> dict:

    required = extract_required_experience(
        job_description
    )

    candidate = extract_candidate_experience(
        resume_text
    )

    if required is None:
        return {
            "score": 100,
            "required_years": None,
            "candidate_years": candidate,
            "status": "No explicit experience requirement found."
        }

    if candidate is None:
        return {
            "score": 0,
            "required_years": required,
            "candidate_years": None,
            "status": "Experience duration could not be verified."
        }

    score = min(
        100,
        round((candidate / required) * 100)
    ) if required > 0 else 100

    return {
        "score": score,
        "required_years": required,
        "candidate_years": candidate,
        "status": (
            "Experience requirement met."
            if candidate >= required
            else "Experience requirement partially met."
        )
    }


# =====================================================
# EDUCATION ANALYSIS
# =====================================================

EDUCATION_LEVELS = {
    "phd": [
        "phd", "doctorate"
    ],
    "masters": [
        "master", "m.tech", "mtech", "mca",
        "mba", "m.sc", "msc", "ms"
    ],
    "bachelors": [
        "bachelor", "b.tech", "btech",
        "b.e.", "be", "bca", "b.sc", "bsc"
    ],
    "diploma": [
        "diploma"
    ]
}


def detect_education_level(text: str):
    normalized = normalize_text(text)

    for level, terms in EDUCATION_LEVELS.items():
        for term in terms:
            if contains_skill(normalized, term):
                return level

    return None


def calculate_education_score(
    resume_text: str,
    job_description: str
) -> dict:

    required = detect_education_level(
        job_description
    )

    candidate = detect_education_level(
        resume_text
    )

    if required is None:
        return {
            "score": 100,
            "required_level": None,
            "candidate_level": candidate,
            "status": "No explicit education requirement found."
        }

    if candidate is None:
        return {
            "score": 0,
            "required_level": required,
            "candidate_level": None,
            "status": "Education level could not be verified."
        }

    levels = {
        "diploma": 1,
        "bachelors": 2,
        "masters": 3,
        "phd": 4
    }

    score = (
        100
        if levels[candidate] >= levels[required]
        else 50
    )

    return {
        "score": score,
        "required_level": required,
        "candidate_level": candidate,
        "status": (
            "Education requirement matched."
            if score == 100
            else "Education requirement may not be met."
        )
    }


# =====================================================
# KEYWORD ANALYSIS
# =====================================================

STOP_WORDS = {
    "the", "and", "for", "with", "from", "this",
    "that", "are", "you", "your", "will", "have",
    "has", "our", "their", "they", "about", "into",
    "must", "should", "would", "can", "able",
    "work", "working", "using", "use", "ability",
    "experience", "years", "year", "required",
    "preferred", "knowledge", "strong", "good",
    "candidate", "role", "team", "job", "responsible",
    "responsibilities", "skills", "skill"
}


def extract_important_keywords(text: str) -> set:
    """Extract significant words from job description."""

    normalized = normalize_text(text)

    words = re.findall(
        r"\b[a-z][a-z0-9+#.-]{2,}\b",
        normalized
    )

    counts = Counter(words)

    return {
        word
        for word, count in counts.items()
        if word not in STOP_WORDS and count >= 1
    }


# =====================================================
# MAIN ATS ANALYSIS ENGINE
# =====================================================

def analyze_ats(
    resume_text: str,
    job_description: str
) -> dict:
    """
    Evidence-based heuristic ATS analysis.

    Weights:
    Skills       = 55%
    Experience   = 20%
    Education    = 10%
    Keywords     = 15%
    """

    if not resume_text.strip():
        raise ValueError("Resume text cannot be empty.")

    if not job_description.strip():
        raise ValueError("Job description cannot be empty.")

    resume_normalized = normalize_text(resume_text)
    jd_normalized = normalize_text(job_description)

    # Extract skills
    resume_skills = extract_skills(resume_normalized)
    jd_skills = extract_skills(jd_normalized)

    resume_skill_set = flatten_skills(resume_skills)
    jd_skill_set = flatten_skills(jd_skills)

    matching_skills = sorted(
        resume_skill_set.intersection(jd_skill_set)
    )

    missing_skills = sorted(
        jd_skill_set.difference(resume_skill_set)
    )

    # Skill score
    skill_score = (
        round(
            len(matching_skills)
            / len(jd_skill_set)
            * 100
        )
        if jd_skill_set
        else 100
    )

    # Experience score
    experience = calculate_experience_score(
        resume_text,
        job_description
    )

    # Education score
    education = calculate_education_score(
        resume_text,
        job_description
    )

    # Important keyword score
    jd_keywords = extract_important_keywords(
        job_description
    )

    resume_keywords = extract_important_keywords(
        resume_text
    )

    matching_keywords = sorted(
        jd_keywords.intersection(resume_keywords)
    )

    missing_keywords = sorted(
        jd_keywords.difference(resume_keywords)
    )

    keyword_score = (
        round(
            len(matching_keywords)
            / len(jd_keywords)
            * 100
        )
        if jd_keywords
        else 100
    )

    # Weighted ATS score
    breakdown = {
        "skills": {
            "weight": 55,
            "score": skill_score
        },
        "experience": {
            "weight": 20,
            "score": experience["score"]
        },
        "education": {
            "weight": 10,
            "score": education["score"]
        },
        "keywords": {
            "weight": 15,
            "score": keyword_score
        }
    }

    ats_score = round(
        sum(
            item["weight"] * item["score"] / 100
            for item in breakdown.values()
        )
    )

    # Match label
    if ats_score >= 80:
        overall_match = "Strong match"
    elif ats_score >= 60:
        overall_match = "Good match"
    elif ats_score >= 40:
        overall_match = "Partial match"
    else:
        overall_match = "Low match"

    # Recommendations
    recommendations = []

    if missing_skills:
        recommendations.append(
            "Develop and demonstrate relevant missing skills: "
            + ", ".join(missing_skills)
        )

    if experience["score"] < 100:
        recommendations.append(
            "Add clear, verifiable work experience details "
            "and employment duration."
        )

    if education["score"] < 100:
        recommendations.append(
            "Clearly mention your degree, specialization, "
            "and relevant education details."
        )

    if missing_keywords:
        recommendations.append(
            "Where accurate, include relevant job-description "
            "terminology in your project and experience descriptions."
        )

    if not recommendations:
        recommendations.append(
            "Continue highlighting measurable achievements "
            "and relevant project outcomes."
        )

    logger.info(
        "ATS analysis completed | Score: %s",
        ats_score
    )

    return {
        "ats_score": ats_score,
        "overall_match": overall_match,

        "score_breakdown": breakdown,

        "matching_skills": matching_skills,
        "missing_skills": missing_skills,

        "skill_categories": {
            "resume": resume_skills,
            "job_description": jd_skills
        },

        "experience_analysis": experience,
        "education_analysis": education,

        "matching_keywords": matching_keywords,
        "missing_keywords": missing_keywords,

        "recommendations": recommendations
    }
