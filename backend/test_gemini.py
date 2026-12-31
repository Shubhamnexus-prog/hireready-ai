from app.services.gemini_service import generate_ai_response


prompt = """
You are an AI interview coach.
Explain what Python is in simple English.
Give the answer in 5 bullet points.
"""

try:
    result = generate_ai_response(prompt)

    print("\nGemini API Response:")
    print(result)

except Exception as error:
    print(f"Test failed: {error}")