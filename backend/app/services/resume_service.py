
from io import BytesIO
import logging

import pymupdf
from docx import Document


logger = logging.getLogger("hireready")

MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB

ALLOWED_EXTENSIONS = {".pdf", ".docx"}


def extract_resume_text(
    file_bytes: bytes,
    filename: str
) -> str:
    """
    Extract readable text from PDF and DOCX resume files.
    """

    if not file_bytes:
        raise ValueError("Uploaded file is empty.")

    if len(file_bytes) > MAX_FILE_SIZE:
        raise ValueError(
            "File size exceeds the maximum allowed limit of 10 MB."
        )

    extension = filename.lower().rsplit(".", 1)

    if len(extension) != 2:
        raise ValueError("Invalid file extension.")

    extension = f".{extension[-1]}"

    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError(
            "Unsupported file format. Please upload PDF or DOCX."
        )

    try:
        if extension == ".pdf":
            resume_text = _extract_pdf_text(file_bytes)

        elif extension == ".docx":
            resume_text = _extract_docx_text(file_bytes)

        else:
            raise ValueError("Unsupported file format.")

        resume_text = resume_text.strip()

        if not resume_text:
            raise ValueError(
                "No readable text found in the uploaded document."
            )

        logger.info(
            "Resume text extracted successfully | File: %s | Characters: %s",
            filename,
            len(resume_text)
        )

        return resume_text

    except ValueError:
        raise

    except Exception:
        logger.exception(
            "Resume extraction failed for file: %s",
            filename
        )

        raise ValueError(
            "Unable to read the uploaded document. "
            "Please upload a valid PDF or DOCX file."
        ) from None


def _extract_pdf_text(file_bytes: bytes) -> str:
    """Extract text from a valid PDF document."""

    if not file_bytes.startswith(b"%PDF-"):
        raise ValueError(
            "Invalid PDF file. Please upload a genuine PDF document."
        )

    try:
        with pymupdf.open(
            stream=file_bytes,
            filetype="pdf"
        ) as pdf_document:

            if pdf_document.is_encrypted:
                raise ValueError(
                    "Password-protected PDF files are not supported."
                )

            extracted_pages = []

            for page in pdf_document:
                page_text = page.get_text("text")

                if page_text.strip():
                    extracted_pages.append(page_text)

            return "\n".join(extracted_pages).strip()

    except ValueError:
        raise

    except Exception:
        logger.exception("PDF extraction failed.")
        raise ValueError(
            "Unable to read PDF. The document may be corrupted."
        ) from None


def _extract_docx_text(file_bytes: bytes) -> str:
    """Extract paragraphs and table text from a DOCX document."""

    if not file_bytes.startswith(b"PK"):
        raise ValueError(
            "Invalid DOCX file. Please upload a genuine DOCX document."
        )

    try:
        document = Document(BytesIO(file_bytes))

        extracted_content = []

        # Extract paragraphs
        for paragraph in document.paragraphs:
            text = paragraph.text.strip()

            if text:
                extracted_content.append(text)

        # Extract table content
        for table in document.tables:
            for row in table.rows:
                row_text = [
                    cell.text.strip()
                    for cell in row.cells
                    if cell.text.strip()
                ]

                if row_text:
                    extracted_content.append(
                        " | ".join(row_text)
                    )

        return "\n".join(extracted_content).strip()

    except Exception:
        logger.exception("DOCX extraction failed.")
        raise ValueError(
            "Unable to read DOCX. The document may be corrupted."
        ) from None
