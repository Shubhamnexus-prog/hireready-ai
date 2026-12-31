
import logging
from google import genai

from app.config import settings

logger = logging.getLogger(__name__)


# Initialize Gemini client
client = genai.Client(
    api_key=settings.GEMINI_API_KEY.get_secret_value()
)


def generate_ai_response(prompt: str) -> str:
    """
    Generate an AI response using the configured Gemini model.

    Args:
        prompt: Input prompt for Gemini.

    Returns:
        Generated AI response as text.

    Raises:
        ValueError: If prompt is empty.
        RuntimeError: If Gemini API request fails.
    """

    if not prompt or not prompt.strip():
        raise ValueError("Prompt cannot be empty.")

    try:
        logger.info(
            "Sending request to Gemini model: %s",
            settings.GEMINI_MODEL
        )

        response = client.models.generate_content(
            model=settings.GEMINI_MODEL,
            contents=prompt
        )

        generated_text = response.text

        if not generated_text:
            logger.warning("Gemini returned an empty response.")
            return "No response generated."

        logger.info("Gemini response generated successfully.")

        return generated_text.strip()

    except Exception:
        logger.exception("Gemini API request failed.")

        raise RuntimeError(
            "Failed to generate AI response. Please try again."
        ) from None
