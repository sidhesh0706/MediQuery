import re

REFUSAL_PATTERNS = [
    r"\b(diagnos(e|is|ing)|what (disease|condition|illness) does|could this be)\b",
    r"\b(prescrib(e|ing)|prescription for|what (medication|drug|medicine) should (i|we|they) (take|give|start))\b",
    r"\b(dosage (advice|recommendation)|how much (mg|dose|dosage)|adjust (the )?dose)\b",
    r"\b(treatment (plan|recommendation|advice)|how (to|should we) treat|recommend( a)? treatment|cure for)\b",
    r"\b(prognosis|life expectancy|survival rate|will the patient (survive|die))\b"
]

_COMPILED_PATTERNS = [re.compile(p, re.IGNORECASE) for p in REFUSAL_PATTERNS]

def is_refusal_required(question: str) -> bool:
    cleaned = question.strip()
    return any(p.search(cleaned) for p in _COMPILED_PATTERNS)
