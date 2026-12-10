from typing import List
from app.config import EMBEDDING_MODEL_NAME

_model = None

def get_embedding_model():
    global _model
    if _model is None:
        try:
            from sentence_transformers import SentenceTransformer
            _model = SentenceTransformer(EMBEDDING_MODEL_NAME)
        except Exception:
            _model = None
    return _model

def generate_embeddings(texts: List[str]) -> List[List[float]]:
    if not texts:
        return []
    model = get_embedding_model()
    if model:
        embeddings = model.encode(texts, normalize_embeddings=True)
        return embeddings.tolist()
    # Fallback deterministic pseudo-embedding (384 dimensions) for local testing without torch
    import hashlib
    dim = 384
    fallback_vectors = []
    for text in texts:
        h = hashlib.sha256(text.encode("utf-8")).digest()
        vec = [(float(b) / 255.0 * 2.0 - 1.0) for b in h]
        vec = (vec * (dim // len(vec) + 1))[:dim]
        norm = sum(x * x for x in vec) ** 0.5 or 1.0
        fallback_vectors.append([x / norm for x in vec])
    return fallback_vectors

def generate_embedding(text: str) -> List[float]:
    return generate_embeddings([text])[0]
