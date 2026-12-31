from pathlib import Path
from app.services.resume_service import extract_resume_text


PDF_PATH = Path(r"E:\HireReady-AI\backend\simple_resume.pdf")


def test_resume_extraction():

    if not PDF_PATH.exists():
        print("Error: simple_resume.pdf not found!")
        return

    try:
        pdf_bytes = PDF_PATH.read_bytes()

        resume_text = extract_resume_text(pdf_bytes)

        print("\nResume extraction successful!")
        print("Total characters:", len(resume_text))

        print("\nExtracted resume preview:")
        print(resume_text[:500])

    except Exception as error:
        print("Resume extraction failed:", error)


if __name__ == "__main__":
    test_resume_extraction()