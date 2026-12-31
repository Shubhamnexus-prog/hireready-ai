
from io import BytesIO

import pymupdf
import pytest
from docx import Document

from app.services.resume_service import extract_resume_text


def create_test_pdf():
    """Create a real PDF document for testing."""

    pdf = pymupdf.open()

    page = pdf.new_page()

    page.insert_text(
        (50, 50),
        "Python Developer Resume"
    )

    page.insert_text(
        (50, 100),
        "Skills: Python, FastAPI, SQL"
    )

    pdf_bytes = pdf.tobytes()
    pdf.close()

    return pdf_bytes


def create_test_docx():
    """Create a real DOCX document for testing."""

    document = Document()

    document.add_heading(
        "Python Developer Resume",
        level=1
    )

    document.add_paragraph(
        "Skills: Python, FastAPI, SQL"
    )

    table = document.add_table(
        rows=1,
        cols=2
    )

    table.rows[0].cells[0].text = "Experience"
    table.rows[0].cells[1].text = "2 Years"

    buffer = BytesIO()

    document.save(buffer)

    return buffer.getvalue()


def test_real_pdf_extraction():
    pdf_bytes = create_test_pdf()

    text = extract_resume_text(
        pdf_bytes,
        "resume.pdf"
    )

    assert "Python Developer Resume" in text
    assert "FastAPI" in text


def test_real_docx_extraction():
    docx_bytes = create_test_docx()

    text = extract_resume_text(
        docx_bytes,
        "resume.docx"
    )

    assert "Python Developer Resume" in text
    assert "FastAPI" in text
    assert "Experience" in text
    assert "2 Years" in text


def test_invalid_pdf_content():
    with pytest.raises(ValueError):
        extract_resume_text(
            b"This is not a PDF",
            "resume.pdf"
        )


def test_invalid_docx_content():
    with pytest.raises(ValueError):
        extract_resume_text(
            b"This is not a DOCX",
            "resume.docx"
        )


def test_unsupported_extension():
    with pytest.raises(ValueError):
        extract_resume_text(
            b"Some content",
            "resume.txt"
        )


def test_empty_file():
    with pytest.raises(ValueError):
        extract_resume_text(
            b"",
            "resume.pdf"
        )
