import logging
logger = logging.getLogger(__name__)

class OCRService:
    async def extract_text(self, file_path: str) -> str:
        try:
            import pytesseract
            from PIL import Image
            img = Image.open(file_path)
            return pytesseract.image_to_string(img)
        except Exception as e:
            logger.warning(f"OCR failed: {e}")
            return ""

    def parse_certificate_fields(self, text: str) -> dict:
        import re
        year_match = re.search(r"\b(19|20)\d{2}\b", text)
        reg_match = re.search(r"(reg|registration|no)[.\s#:]*([A-Z0-9\-]+)", text, re.IGNORECASE)
        return {
            "cert_name": text[:80].strip() if text else "",
            "issue_year": year_match.group(0) if year_match else "",
            "registration_no": reg_match.group(2) if reg_match else "",
            "institution": "",
        }
