
import os
import httpx

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException

load_dotenv()

router = APIRouter(
    prefix="/api/liveavatar",
    tags=["LiveAvatar"]
)

BASE_URL = "https://api.liveavatar.com"


def get_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise HTTPException(
            status_code=500,
            detail=f"Missing environment variable: {name}"
        )
    return value


# -----------------------------------------
# CREATE INTERVIEWER CONTEXT
# -----------------------------------------

@router.post("/create-context")
async def create_interviewer_context():

    api_key = get_env("LIVEAVATAR_API_KEY")

    payload = {
        "name": "HireReady AI Interviewer",
        "prompt": """
        You are a professional female AI interviewer at HireReady AI.

        Conduct a realistic job interview for a Junior AI Engineer.

        Interview rules:
        1. Greet the candidate professionally.
        2. Ask one question at a time.
        3. Ask about Python, Machine Learning, Deep Learning,
           NLP, Generative AI, LLMs and projects.
        4. Listen carefully to the candidate's response.
        5. Ask relevant follow-up questions.
        6. Keep responses natural and concise.
        7. Do not reveal ideal answers before the candidate responds.
        8. Maintain a professional and friendly tone.
        9. Conduct the interview in English.
        10. Give constructive feedback when appropriate.
        """,
        "opening_text": (
            "Hello! Welcome to your HireReady AI interview. "
            "I am your interviewer today. "
            "Could you please introduce yourself?"
        )
    }

    headers = {
        "X-API-KEY": api_key,
        "Content-Type": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{BASE_URL}/v1/contexts",
                headers=headers,
                json=payload
            )

        if response.status_code not in (200, 201):
            raise HTTPException(
                status_code=502,
                detail=f"LiveAvatar context error: {response.text}"
            )

        result = response.json()

        return {
            "success": True,
            "message": "Interviewer context created",
            "data": result.get("data", result)
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"LiveAvatar connection error: {str(error)}"
        )


# -----------------------------------------
# CREATE LIVEAVATAR SESSION
# -----------------------------------------

@router.post("/create-session")
async def create_liveavatar_session():

    api_key = get_env("LIVEAVATAR_API_KEY")
    avatar_id = get_env("LIVEAVATAR_AVATAR_ID")
    voice_id = get_env("LIVEAVATAR_VOICE_ID")
    context_id = get_env("LIVEAVATAR_CONTEXT_ID")

    is_sandbox = (
        os.getenv("LIVEAVATAR_IS_SANDBOX", "false").lower()
        in ("true", "1", "yes")
    )

    payload = {
        "mode": "FULL",
        "is_sandbox": is_sandbox,
        "avatar_id": avatar_id,
        "avatar_persona": {
            "voice_id": voice_id,
            "context_id": context_id,
            "language": "en"
        }
    }

    headers = {
        "X-API-KEY": api_key,
        "Content-Type": "application/json",
        "Accept": "application/json"
    }

    try:
        async with httpx.AsyncClient(timeout=30) as client:

            response = await client.post(
                f"{BASE_URL}/v1/sessions/token",
                headers=headers,
                json=payload
            )

        if response.status_code not in (200, 201):

            raise HTTPException(
                status_code=502,
                detail={
                    "message": "LiveAvatar session creation failed",
                    "upstream_status": response.status_code,
                    "upstream_response": response.text
                }
            )

        result = response.json()
        data = result.get("data", {})

        session_id = data.get("session_id")
        session_token = data.get("session_token")

        if not session_id or not session_token:
            raise HTTPException(
                status_code=502,
                detail="Session ID or session token missing in LiveAvatar response"
            )

        return {
            "success": True,
            "message": "LiveAvatar session created successfully",
            "session_id": session_id,
            "session_token": session_token
        }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"LiveAvatar connection error: {str(error)}"
        )
