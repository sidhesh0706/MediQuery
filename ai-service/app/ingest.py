import os
import re
from typing import List, Dict, Any, Tuple, Optional
from datetime import date
import dateparser

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None

try:
    import pytesseract
    from PIL import Image
except ImportError:
    pytesseract = None
    Image = None

DOC_TYPE_KEYWORDS = {
    "lab_report": ["laboratory", "lab report", "specimen", "hba1c", "glucose", "cholesterol", "panel", "triglycerides", "creatinine"],
    "consultation_note": ["consultation", "consult", "clinic visit", "wellness visit", "assessment and plan", "chief complaint", "history of present"],
    "radiology_report": ["radiology", "x-ray", "mri", "ct scan", "ultrasound", "impression", "findings", "scan"],
    "prescription": ["prescription", "rx", "dispense", "refills", "sig:", "tablets", "capsule", "inhaler"],
    "discharge_summary": ["discharge summary", "hospital course", "admission date", "discharge date", "inpatient"]
}

def extract_text_from_file(file_path: str) -> List[Dict[str, Any]]:
    ext = os.path.splitext(file_path)[1].lower()
    pages_text = []

    if ext == ".pdf" and fitz:
        doc = fitz.open(file_path)
        for page_num in range(len(doc)):
            page = doc[page_num]
            text = page.get_text()
            if not text.strip() and pytesseract and Image:
                pix = page.get_pixmap()
                img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
                text = pytesseract.image_to_string(img)
            pages_text.append({"page": page_num + 1, "text": text.strip()})
        doc.close()
    elif ext in [".png", ".jpg", ".jpeg", ".tiff"] and pytesseract and Image:
        img = Image.open(file_path)
        text = pytesseract.image_to_string(img)
        pages_text.append({"page": 1, "text": text.strip()})
    else:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
        pages_text.append({"page": 1, "text": content.strip()})

    return pages_text

def infer_doc_type(text: str) -> str:
    text_lower = text.lower()
    scores = {}
    for dtype, keywords in DOC_TYPE_KEYWORDS.items():
        score = sum(1 for kw in keywords if kw in text_lower)
        if score > 0:
            scores[dtype] = score
    if not scores:
        return "other"
    return max(scores, key=scores.get)

def extract_doc_date(text: str) -> Optional[str]:
    # Look for explicit date prefixes
    date_patterns = [
        r"(?:date of service|exam date|admission date|date)\s*[:\-]\s*(\d{4}[\-/]\d{1,2}[\-/]\d{1,2})",
        r"(?:date of service|exam date|admission date|date)\s*[:\-]\s*([A-Za-z]+\s+\d{1,2},?\s+\d{4})",
        r"\b(\d{4}-\d{2}-\d{2})\b"
    ]
    for pattern in date_patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            parsed = dateparser.parse(match.group(1))
            if parsed:
                return parsed.date().isoformat()
    parsed = dateparser.parse(text[:400])
    return parsed.date().isoformat() if parsed else None
