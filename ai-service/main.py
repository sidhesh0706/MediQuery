from typing import Optional
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import psycopg2
from app.config import DATABASE_URL, REFUSAL_MESSAGE
from app.guardrails import is_refusal_required
from app.ingest import extract_text_from_file, infer_doc_type, extract_doc_date
from app.chunking import chunk_page_text
from app.embeddings import generate_embeddings
from app.retrieval import retrieve_top_k
from app.generation import generate_grounded_answer

app = FastAPI(title="MediQuery AI Service", version="1.0.0")

class IngestRequest(BaseModel):
    document_id: int
    patient_id: int
    path: str

class QueryRequest(BaseModel):
    patient_id: int
    question: str
    from_date: Optional[str] = None
    to_date: Optional[str] = None

@app.get("/health")
def health():
    return {"status": "ok", "service": "ai-service"}

@app.post("/ingest")
def ingest_document(req: IngestRequest):
    pages = extract_text_from_file(req.path)
    if not pages:
        raise HTTPException(status_code=400, detail="No readable content found in document")

    full_text = "\n".join(p["text"] for p in pages)
    doc_type = infer_doc_type(full_text)
    doc_date = extract_doc_date(full_text)

    all_chunks = []
    for p in pages:
        page_chunks = chunk_page_text(p["text"], page_number=p["page"])
        all_chunks.extend(page_chunks)

    if not all_chunks:
        raise HTTPException(status_code=400, detail="Failed to generate chunks")

    texts = [c["text"] for c in all_chunks]
    embeddings = generate_embeddings(texts)

    conn = psycopg2.connect(DATABASE_URL)
    try:
        with conn.cursor() as cur:
            # Update document metadata
            cur.execute("""
                UPDATE documents 
                SET doc_type = %s, doc_date = %s, page_count = %s
                WHERE id = %s
            """, (doc_type, doc_date, len(pages), req.document_id))

            # Insert chunks with embeddings
            for chunk, emb in zip(all_chunks, embeddings):
                vector_str = "[" + ",".join(f"{x:.6f}" for x in emb) + "]"
                cur.execute("""
                    INSERT INTO chunks (document_id, patient_id, page, text, embedding, doc_date, doc_type)
                    VALUES (%s, %s, %s, %s, %s::vector, %s, %s)
                """, (req.document_id, req.patient_id, chunk["page"], chunk["text"], vector_str, doc_date, doc_type))
        conn.commit()
    finally:
        conn.close()

    return {
        "status": "success",
        "chunks_created": len(all_chunks),
        "doc_type": doc_type,
        "doc_date": doc_date,
        "page_count": len(pages)
    }

@app.post("/query")
def query_records(req: QueryRequest):
    if is_refusal_required(req.question):
        return {
            "answer": REFUSAL_MESSAGE,
            "found": False,
            "refused": True,
            "citations": [],
            "excerpts": []
        }

    chunks = retrieve_top_k(
        patient_id=req.patient_id,
        question=req.question,
        from_date=req.from_date,
        to_date=req.to_date,
        top_k=5
    )

    result = generate_grounded_answer(req.question, chunks)
    result["refused"] = False
    return result
