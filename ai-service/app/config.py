import os
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://mediquery:mediquery_pass@localhost:5432/mediquery_db")
ANTHROPIC_API_KEY: str = os.getenv("ANTHROPIC_API_KEY", "")
EMBEDDING_MODEL_NAME: str = os.getenv("EMBEDDING_MODEL_NAME", "sentence-transformers/all-MiniLM-L6-v2")
TESSERACT_CMD: str = os.getenv("TESSERACT_CMD", "tesseract")
REFUSAL_MESSAGE: str = (
    "MediQuery is a clinical history retrieval assistant only. "
    "It does not provide diagnoses, treatment recommendations, prescriptions, dosage advice, or prognosis. "
    "Please consult a licensed medical clinician."
)
NOT_FOUND_MESSAGE: str = "Not found in the available records."
